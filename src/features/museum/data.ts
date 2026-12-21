import "server-only";
/**
 * Public Omantel Museum data. Cached under the "museum" tag; every admin change calls revalidateTag("museum").
 * Only PUBLISHED, non-deleted pieces are returned. Display only: museum pieces are never for sale.
 */
import { unstable_cache } from "next/cache";
import type { MuseumKind } from "@prisma/client";
import { db } from "@/lib/db";
import { parseVideoLink, type MuseumReference, type MuseumSection } from "./schema";

export const MUSEUM_TAG = "museum";

type Photo = { src: string; width: number; height: number; caption: string };

export interface MuseumPiece {
  slug: string;
  number: string;
  kind: MuseumKind;
  hall: string;
  title: string;
  subtitle: string;
  summary: string;
  body: string[];
  facts: { label: string; value: string }[];
  stepsTitle: string;
  steps: string[];
  sections: { title: string; body: string[] }[];
  references: MuseumReference[];
  video: { kind: "file" | "youtube"; src: string; caption: string } | null;
  photos: Photo[];
  /** AI-generated usage illustrations (never archival); kept apart from the real photos and always labelled. */
  scenes: Photo[];
  updatedAt: Date;
}

const load = unstable_cache(
  async () =>
    db.museumItem.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      include: { images: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] } },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
  // Keyed per deployment: migrations and the seed run at deploy time without calling revalidateTag.
  ["museum-published", process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.VERCEL_DEPLOYMENT_ID ?? "local"],
  { tags: [MUSEUM_TAG] },
);

const AI_SCENE = /-scene\.\w+$|مولّدة بالذكاء الاصطناعي|generated with AI/i;
/** The caption prefix that says the picture is AI-made is shown as a badge instead, so it is cut from the caption text. */
const sceneCaption = (c: string) => c.replace(/^.*?(?:أرشيف عُمانتل|Omantel archive)\s*[:：]\s*/, "");

const paragraphs = (s: string) => s.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
/** "Label: value" (first colon) → pair; a line without a colon is a value with no label. */
const fact = (line: string) => {
  const i = line.search(/[:：]/);
  return i > 0 ? { label: line.slice(0, i).trim(), value: line.slice(i + 1).trim() } : { label: "", value: line };
};

export function localize(r: Awaited<ReturnType<typeof load>>[number], locale: string): MuseumPiece {
  const ar = locale === "ar";
  const pick = (a: string, e: string) => (ar ? a || e : e || a);
  const pickList = (a: string[], e: string[]) => (ar ? (a.length ? a : e) : e.length ? e : a);
  const video = r.videoUrl ? parseVideoLink(r.videoUrl) : null;
  return {
    slug: r.slug,
    number: r.number,
    kind: r.kind,
    hall: pick(r.hallAr, r.hallEn),
    title: pick(r.titleAr, r.titleEn),
    subtitle: pick(r.subtitleAr, r.subtitleEn),
    summary: pick(r.summaryAr, r.summaryEn),
    body: paragraphs(pick(r.bodyAr, r.bodyEn)),
    facts: pickList(r.factsAr, r.factsEn).map(fact),
    stepsTitle: pick(r.stepsTitleAr, r.stepsTitleEn),
    steps: pickList(r.stepsAr, r.stepsEn),
    sections: ((r.sections as unknown as MuseumSection[]) ?? [])
      .map((s) => ({ title: pick(s.titleAr, s.titleEn), body: paragraphs(pick(s.bodyAr, s.bodyEn)) }))
      .filter((s) => s.title || s.body.length),
    references: (r.references as unknown as MuseumReference[]) ?? [],
    video: video ? { ...video, caption: pick(r.videoCaptionAr, r.videoCaptionEn) } : null,
    photos: r.images
      .filter((i) => !AI_SCENE.test(i.url) && !AI_SCENE.test(i.captionAr + i.captionEn))
      .map((i) => ({ src: i.url, width: i.width, height: i.height, caption: pick(i.captionAr, i.captionEn) })),
    scenes: r.images
      .filter((i) => AI_SCENE.test(i.url) || AI_SCENE.test(i.captionAr + i.captionEn))
      .map((i) => ({ src: i.url, width: i.width, height: i.height, caption: sceneCaption(pick(i.captionAr, i.captionEn)) })),
    updatedAt: r.updatedAt,
  };
}

export async function getMuseumPieces(locale: string): Promise<MuseumPiece[]> {
  return (await load()).map((r) => localize(r, locale));
}

export async function getMuseumPiece(slug: string, locale: string): Promise<MuseumPiece | null> {
  const r = (await load()).find((x) => x.slug === slug);
  return r ? localize(r, locale) : null;
}
