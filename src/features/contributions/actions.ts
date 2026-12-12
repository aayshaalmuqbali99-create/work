"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import type { ContributionStatus, MuseumKind, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { clientInfo } from "@/lib/request";
import { rateLimit } from "@/lib/rate-limit";
import { requireUser } from "@/lib/auth/guard";
import { copyStored, deleteStored, saveImage, UploadError } from "@/lib/storage";
import { slugify } from "@/lib/slug";
import { MUSEUM_TAG } from "@/features/museum/data";

export type ContributionFormState = { ok: boolean; message?: string; fieldErrors?: Record<string, string> };
export type Photo = { url: string; width: number; height: number };

const MAX_CONTRIBUTION_PHOTOS = 6;
const ADMIN_PATH = "/[locale]/admin/(panel)/contributions";

const schema = z.object({
  kind: z.enum(["PHOTO", "DEVICE", "DOCUMENT", "INFO"]),
  title: z.string().trim().min(3, "required").max(160),
  description: z.string().trim().min(10, "tooShort").max(4000),
  era: z.string().trim().max(80).default(""),
  place: z.string().trim().max(160).default(""),
  whereNow: z.string().trim().max(300).default(""),
  name: z.string().trim().min(2, "required").max(120),
  employeeNo: z.string().trim().min(2, "required").max(40),
  department: z.string().trim().max(160).default(""),
  email: z.union([z.literal(""), z.string().trim().toLowerCase().email("invalidEmail").max(160)]).default(""),
  phone: z.string().trim().regex(/^\+?[\d\s-]{7,20}$/, "invalidPhone"),
  creditName: z.boolean(),
  consent: z.literal(true, { errorMap: () => ({ message: "consentRequired" }) }),
});
const KNOWN = ["required", "tooShort", "invalidEmail", "invalidPhone", "consentRequired"];

/** Public: an employee sends heritage photos, a device, a document or information. Rate-limited. */
export async function submitContributionAction(_prev: ContributionFormState, form: FormData): Promise<ContributionFormState> {
  // Bots fill every field, people never see this one.
  if (String(form.get("website") ?? "")) return { ok: true };
  const str = (k: string) => String(form.get(k) ?? "");
  const parsed = schema.safeParse({
    kind: form.get("kind"), title: str("title"), description: str("description"), era: str("era"), place: str("place"), whereNow: str("whereNow"),
    name: str("name"), employeeNo: str("employeeNo"), department: str("department"), email: str("email"), phone: str("phone"),
    creditName: form.get("creditName") === "on", consent: form.get("consent") === "on",
  });
  const files = form.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) {
      const k = String(i.path[0]);
      if (!fieldErrors[k]) fieldErrors[k] = KNOWN.includes(i.message) ? i.message : "required";
    }
    return { ok: false, message: "errors", fieldErrors };
  }
  const v = parsed.data;
  if (v.kind === "PHOTO" && files.length === 0) return { ok: false, message: "errors", fieldErrors: { photos: "photoRequired" } };
  if (files.length > MAX_CONTRIBUTION_PHOTOS) return { ok: false, message: "errors", fieldErrors: { photos: "tooManyPhotos" } };

  const { ip } = await clientInfo();
  const limited = await rateLimit(`contribution:${ip}`, 6, 60 * 60_000);
  if (!limited.ok) return { ok: false, message: "tooMany" };

  const photos: Photo[] = [];
  try {
    for (const f of files) photos.push(await saveImage(f, "contributions"));
  } catch (e) {
    await Promise.all(photos.map((p) => deleteStored(p.url)));
    if (e instanceof UploadError) return { ok: false, message: "errors", fieldErrors: { photos: e.code === "TOO_LARGE" ? "photoTooLarge" : "photoBadType" } };
    console.error("contribution upload failed", e);
    return { ok: false, message: "uploadFailed" };
  }
  const { consent: _consent, ...data } = v;
  void _consent;
  await db.contribution.create({ data: { ...data, photos: photos as unknown as Prisma.InputJsonValue, ip } });
  revalidatePath(ADMIN_PATH, "page");
  return { ok: true };
}

/** Admin: change status / internal note. */
export async function updateContributionAction(id: string, status: ContributionStatus, adminNote: string): Promise<{ ok: boolean }> {
  const user = await requireUser("ADMIN");
  const before = await db.contribution.findFirst({ where: { id, deletedAt: null }, select: { status: true } });
  if (!before) return { ok: false };
  await db.contribution.update({ where: { id }, data: { status, adminNote: adminNote.slice(0, 2000) } });
  await audit({ userId: user.id, action: "contribution.update", entity: "contribution", entityId: id, before: { status: before.status }, after: { status } });
  revalidatePath(ADMIN_PATH, "page");
  return { ok: true };
}

/** Admin: delete a contribution and its private photos (museum copies are kept). */
export async function deleteContributionAction(id: string): Promise<{ ok: boolean }> {
  const user = await requireUser("ADMIN");
  const c = await db.contribution.findFirst({ where: { id, deletedAt: null } });
  if (!c) return { ok: false };
  await Promise.all((c.photos as unknown as Photo[]).map((p) => deleteStored(p.url)));
  await db.contribution.update({ where: { id }, data: { deletedAt: new Date(), photos: [] } });
  await audit({ userId: user.id, action: "contribution.delete", entity: "contribution", entityId: id, before: { title: c.title, name: c.name } });
  revalidatePath(ADMIN_PATH, "page");
  return { ok: true };
}

const hasArabic = (s: string) => /[؀-ۿ]/.test(s);
const KIND: Record<string, MuseumKind> = { PHOTO: "PHOTO", DOCUMENT: "DOCUMENT", DEVICE: "OBJECT", INFO: "DOCUMENT" };

/**
 * Admin: start a museum piece (DRAFT, not public) from a contribution. Photos are copied into the public
 * museum folder; the text goes in as written so the admin can check and complete it before publishing.
 */
export async function createMuseumDraftAction(id: string): Promise<{ ok: boolean; itemId?: string }> {
  const user = await requireUser("ADMIN");
  const c = await db.contribution.findFirst({ where: { id, deletedAt: null } });
  if (!c) return { ok: false };
  if (c.museumItemId && (await db.museumItem.findFirst({ where: { id: c.museumItemId, deletedAt: null }, select: { id: true } }))) return { ok: true, itemId: c.museumItemId };

  const ar = hasArabic(c.title + c.description);
  const facts = [c.era && `${ar ? "الفترة" : "Period"}: ${c.era}`, c.place && `${ar ? "المكان" : "Place"}: ${c.place}`, c.creditName && `${ar ? "مساهمة من" : "Contributed by"}: ${c.name}${c.department ? ` — ${c.department}` : ""}`].filter(Boolean) as string[];
  // Arabic titles have no Latin letters to build an address from; the admin can set a nicer one in the editor.
  const base = ar ? `contribution-${c.id.slice(-8)}` : slugify(c.title);
  let slug = base;
  for (let i = 2; await db.museumItem.findUnique({ where: { slug }, select: { id: true } }); i++) slug = `${base}-${i}`;
  const last = await db.museumItem.aggregate({ _max: { sortOrder: true } });

  const item = await db.museumItem.create({
    data: {
      slug,
      status: "DRAFT",
      kind: KIND[c.kind],
      sortOrder: (last._max.sortOrder ?? 0) + 10,
      ...(ar ? { titleAr: c.title, bodyAr: c.description, factsAr: facts } : { titleEn: c.title, bodyEn: c.description, factsEn: facts }),
    },
  });
  let order = 0;
  for (const p of c.photos as unknown as Photo[]) {
    const url = await copyStored(p.url, "museum");
    if (url) await db.museumImage.create({ data: { itemId: item.id, url, width: p.width, height: p.height, sortOrder: order++ } });
  }
  await db.contribution.update({ where: { id }, data: { museumItemId: item.id, status: c.status === "PUBLISHED" ? c.status : "ACCEPTED" } });
  await audit({ userId: user.id, action: "contribution.toMuseum", entity: "contribution", entityId: id, after: { museumItemId: item.id, slug } });
  revalidateTag(MUSEUM_TAG);
  revalidatePath(ADMIN_PATH, "page");
  return { ok: true, itemId: item.id };
}
