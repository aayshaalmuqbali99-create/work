"use server";

import { revalidateTag } from "next/cache";
import { getLocale } from "next-intl/server";
import type { ContentStatus, Prisma } from "@prisma/client";
import { redirect } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { requireUser } from "@/lib/auth/guard";
import { deleteStored, saveImage, saveVideo, UploadError } from "@/lib/storage";
import { slugify } from "@/lib/slug";
import { fieldErrors, type FormState } from "@/features/admin/schemas";
import { MUSEUM_TAG } from "./data";
import { museumSchema, parseVideoLink } from "./schema";

const FIELDS = [
  "titleAr", "titleEn", "subtitleAr", "subtitleEn", "number", "slug", "kind", "hallAr", "hallEn", "summaryAr", "summaryEn",
  "bodyAr", "bodyEn", "factsAr", "factsEn", "stepsTitleAr", "stepsTitleEn", "stepsAr", "stepsEn", "sections", "references",
  "videoCaptionAr", "videoCaptionEn", "sortOrder",
] as const;

const uploadMessage = (e: UploadError) => ({ TOO_LARGE: "uploadTooLarge", BAD_TYPE: "uploadBadType", EMPTY: "uploadEmpty" })[e.code];

function changed(before: Record<string, unknown>, after: Record<string, unknown>) {
  const b: Record<string, unknown> = {};
  const a: Record<string, unknown> = {};
  for (const k of FIELDS) {
    if (JSON.stringify(before[k] ?? null) !== JSON.stringify(after[k] ?? null)) {
      b[k] = before[k] ?? null;
      a[k] = after[k] ?? null;
    }
  }
  return { before: b, after: a, any: Object.keys(a).length > 0 };
}

async function uniqueSlug(base: string, exceptId?: string) {
  const root = base || "piece";
  let slug = root;
  for (let i = 2; ; i++) {
    const hit = await db.museumItem.findUnique({ where: { slug }, select: { id: true } });
    if (!hit || hit.id === exceptId) return slug;
    slug = `${root}-${i}`;
  }
}

/** Create (id empty) or update a museum piece. */
export async function saveMuseumItemAction(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const id = (form.get("id") as string) || null;
  const raw = Object.fromEntries(FIELDS.map((k) => [k, (form.get(k) ?? undefined) as string | undefined]));
  const parsed = museumSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: "fixErrors", fieldErrors: fieldErrors(parsed.error) };
  const { slug: wantedSlug, ...v } = parsed.data;
  const data = { ...v, sections: v.sections as Prisma.InputJsonValue, references: v.references as Prisma.InputJsonValue };

  if (!id) {
    const slug = await uniqueSlug(wantedSlug || slugify(v.titleEn) || slugify(v.number));
    const created = await db.museumItem.create({ data: { ...data, slug, status: "DRAFT" } });
    await audit({ userId: user.id, action: "museum.create", entity: "museum", entityId: created.id, after: { ...v, slug } as Prisma.InputJsonValue });
    revalidateTag(MUSEUM_TAG);
    redirect({ href: `/admin/museum/${created.id}`, locale: await getLocale() });
  }

  const existing = await db.museumItem.findFirst({ where: { id: id!, deletedAt: null } });
  if (!existing) return { ok: false, message: "notFound" };
  if (wantedSlug && wantedSlug !== existing.slug) {
    const taken = await db.museumItem.findUnique({ where: { slug: wantedSlug }, select: { id: true } });
    if (taken && taken.id !== existing.id) return { ok: false, message: "fixErrors", fieldErrors: { slug: "slugTaken" } };
  }
  const updated = await db.museumItem.update({ where: { id: existing.id }, data: { ...data, slug: wantedSlug || existing.slug } });
  const diff = changed(existing as unknown as Record<string, unknown>, updated as unknown as Record<string, unknown>);
  if (diff.any) {
    await audit({ userId: user.id, action: "museum.update", entity: "museum", entityId: existing.id, before: diff.before as Prisma.InputJsonValue, after: diff.after as Prisma.InputJsonValue });
  }
  revalidateTag(MUSEUM_TAG);
  return { ok: true, message: "saved", at: Date.now() };
}

export async function setMuseumStatusAction(id: string, status: ContentStatus): Promise<FormState> {
  const user = await requireUser();
  const it = await db.museumItem.findFirst({ where: { id, deletedAt: null }, include: { _count: { select: { images: true } } } });
  if (!it) return { ok: false, message: "notFound" };
  if (status === "PUBLISHED" && (!it.titleAr.trim() || it._count.images === 0)) return { ok: false, message: "museumPublishNeeds" };
  await db.museumItem.update({ where: { id }, data: { status } });
  await audit({ userId: user.id, action: "museum.status", entity: "museum", entityId: id, before: { status: it.status }, after: { status } });
  revalidateTag(MUSEUM_TAG);
  return { ok: true, message: "saved", at: Date.now() };
}

/** Administrators only. Soft delete: hidden everywhere, kept with its history. */
export async function deleteMuseumItemAction(id: string): Promise<FormState> {
  const user = await requireUser("ADMIN");
  const it = await db.museumItem.findFirst({ where: { id, deletedAt: null } });
  if (!it) return { ok: false, message: "notFound" };
  await db.museumItem.update({ where: { id }, data: { deletedAt: new Date(), status: "ARCHIVED" } });
  await audit({ userId: user.id, action: "museum.delete", entity: "museum", entityId: id, before: { slug: it.slug, titleAr: it.titleAr, status: it.status } });
  revalidateTag(MUSEUM_TAG);
  redirect({ href: "/admin/museum", locale: await getLocale() });
  return { ok: true };
}

/** Add one or more photos to a piece. */
export async function addMuseumPhotosAction(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const id = form.get("id") as string;
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return { ok: false, message: "uploadEmpty" };
  const it = await db.museumItem.findFirst({ where: { id, deletedAt: null }, select: { id: true } });
  if (!it) return { ok: false, message: "notFound" };
  const last = await db.museumImage.aggregate({ where: { itemId: id }, _max: { sortOrder: true } });
  let order = (last._max.sortOrder ?? -1) + 1;
  const urls: string[] = [];
  try {
    for (const f of files) {
      const img = await saveImage(f, "museum");
      await db.museumImage.create({ data: { itemId: id, ...img, sortOrder: order++ } });
      urls.push(img.url);
    }
  } catch (e) {
    if (e instanceof UploadError) return { ok: false, message: uploadMessage(e) };
    throw e;
  } finally {
    if (urls.length) await audit({ userId: user.id, action: "museum.photo.add", entity: "museum", entityId: id, after: { urls } });
    revalidateTag(MUSEUM_TAG);
  }
  return { ok: true, message: "saved", at: Date.now() };
}

export async function updateMuseumPhotoAction(photoId: string, input: { captionAr: string; captionEn: string }): Promise<FormState> {
  const user = await requireUser();
  const captionAr = String(input.captionAr ?? "").trim().slice(0, 300);
  const captionEn = String(input.captionEn ?? "").trim().slice(0, 300);
  const p = await db.museumImage.findUnique({ where: { id: photoId } });
  if (!p) return { ok: false, message: "notFound" };
  await db.museumImage.update({ where: { id: photoId }, data: { captionAr, captionEn } });
  await audit({ userId: user.id, action: "museum.photo.caption", entity: "museum", entityId: p.itemId, before: { captionAr: p.captionAr, captionEn: p.captionEn }, after: { captionAr, captionEn } });
  revalidateTag(MUSEUM_TAG);
  return { ok: true, message: "saved", at: Date.now() };
}

/** Move a photo one place earlier (-1) or later (+1); the first photo is the main one. */
export async function moveMuseumPhotoAction(photoId: string, dir: -1 | 1): Promise<FormState> {
  await requireUser();
  const p = await db.museumImage.findUnique({ where: { id: photoId } });
  if (!p) return { ok: false, message: "notFound" };
  const list = await db.museumImage.findMany({ where: { itemId: p.itemId }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
  const i = list.findIndex((x) => x.id === photoId);
  const j = i + dir;
  if (j < 0 || j >= list.length) return { ok: true };
  [list[i], list[j]] = [list[j], list[i]];
  await db.$transaction(list.map((x, k) => db.museumImage.update({ where: { id: x.id }, data: { sortOrder: k } })));
  revalidateTag(MUSEUM_TAG);
  return { ok: true, message: "saved", at: Date.now() };
}

export async function removeMuseumPhotoAction(photoId: string): Promise<FormState> {
  const user = await requireUser();
  const p = await db.museumImage.findUnique({ where: { id: photoId } });
  if (!p) return { ok: false, message: "notFound" };
  await db.museumImage.delete({ where: { id: photoId } });
  await deleteStored(p.url);
  await audit({ userId: user.id, action: "museum.photo.remove", entity: "museum", entityId: p.itemId, before: { url: p.url } });
  revalidateTag(MUSEUM_TAG);
  return { ok: true, message: "saved", at: Date.now() };
}

/** Upload a short video file, or save a link (YouTube or a direct video file). */
export async function setMuseumVideoAction(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const id = form.get("id") as string;
  const file = form.get("file");
  const link = String(form.get("link") ?? "").trim();
  const it = await db.museumItem.findFirst({ where: { id, deletedAt: null } });
  if (!it) return { ok: false, message: "notFound" };
  let url: string;
  if (file instanceof File && file.size > 0) {
    try {
      url = (await saveVideo(file, "museum")).url;
    } catch (e) {
      if (e instanceof UploadError) return { ok: false, message: e.code === "TOO_LARGE" ? "videoTooLarge" : e.code === "BAD_TYPE" ? "videoBadType" : "uploadEmpty" };
      throw e;
    }
  } else if (link) {
    if (!parseVideoLink(link)) return { ok: false, message: "videoBadLink" };
    url = link;
  } else {
    return { ok: false, message: "uploadEmpty" };
  }
  await db.museumItem.update({ where: { id }, data: { videoUrl: url } });
  if (it.videoUrl && it.videoUrl !== url) await deleteStored(it.videoUrl);
  await audit({ userId: user.id, action: "museum.video", entity: "museum", entityId: id, before: { videoUrl: it.videoUrl }, after: { videoUrl: url } });
  revalidateTag(MUSEUM_TAG);
  return { ok: true, message: "saved", at: Date.now() };
}

export async function removeMuseumVideoAction(id: string): Promise<FormState> {
  const user = await requireUser();
  const it = await db.museumItem.findFirst({ where: { id, deletedAt: null } });
  if (!it) return { ok: false, message: "notFound" };
  await db.museumItem.update({ where: { id }, data: { videoUrl: null } });
  if (it.videoUrl) await deleteStored(it.videoUrl);
  await audit({ userId: user.id, action: "museum.video", entity: "museum", entityId: id, before: { videoUrl: it.videoUrl }, after: { videoUrl: null } });
  revalidateTag(MUSEUM_TAG);
  return { ok: true, message: "saved", at: Date.now() };
}
