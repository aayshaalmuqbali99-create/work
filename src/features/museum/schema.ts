import { z } from "zod";

/** Error messages are Admin.* translation keys. */
const text = (max: number) => z.string().trim().max(max, "tooLong");
const lines = (maxLines: number, maxLen = 500) =>
  z
    .string()
    .default("")
    .transform((s) => s.split(/\r?\n/).map((l) => l.trim()).filter(Boolean))
    .pipe(z.array(z.string().max(maxLen, "tooLong")).max(maxLines, "tooLong"));

export const museumSectionSchema = z.object({
  titleAr: text(200).default(""),
  titleEn: text(200).default(""),
  bodyAr: text(6000).default(""),
  bodyEn: text(6000).default(""),
});
export type MuseumSection = z.infer<typeof museumSectionSchema>;

export const museumReferenceSchema = z.object({ label: text(300), url: z.string().url().max(1000).or(z.literal("")) });
export type MuseumReference = z.infer<typeof museumReferenceSchema>;

/** "Label | https://…" per line; a line without a link is kept as plain text. */
const references = z
  .string()
  .default("")
  .transform((s, ctx) => {
    const out: MuseumReference[] = [];
    for (const raw of s.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
      const m = raw.match(/^(.*?)\s*\|\s*(https?:\/\/\S+)$/) ?? raw.match(/^()(https?:\/\/\S+)$/);
      const label = (m ? m[1] || m[2] : raw).slice(0, 300);
      const url = m ? m[2] : "";
      if (url && !z.string().url().safeParse(url).success) {
        ctx.addIssue({ code: "custom", message: "invalidUrl" });
        return z.NEVER;
      }
      out.push({ label, url });
    }
    if (out.length > 30) {
      ctx.addIssue({ code: "custom", message: "tooLong" });
      return z.NEVER;
    }
    return out;
  });

const sections = z
  .string()
  .default("[]")
  .transform((s, ctx) => {
    try {
      return JSON.parse(s || "[]");
    } catch {
      ctx.addIssue({ code: "custom", message: "required" });
      return z.NEVER;
    }
  })
  .pipe(z.array(museumSectionSchema).max(20, "tooLong"))
  .transform((arr) => arr.filter((x) => x.titleAr || x.titleEn || x.bodyAr || x.bodyEn));

export const museumSchema = z.object({
  titleAr: text(200).min(1, "required"),
  titleEn: text(200).default(""),
  subtitleAr: text(300).default(""),
  subtitleEn: text(300).default(""),
  number: text(60).default(""),
  slug: z.string().trim().max(90, "tooLong").regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "invalidSlug").or(z.literal("")),
  kind: z.enum(["OBJECT", "PHOTO", "DOCUMENT"]),
  hallAr: text(120).default(""),
  hallEn: text(120).default(""),
  summaryAr: text(1500).default(""),
  summaryEn: text(1500).default(""),
  bodyAr: text(12000).default(""),
  bodyEn: text(12000).default(""),
  factsAr: lines(40),
  factsEn: lines(40),
  stepsTitleAr: text(200).default(""),
  stepsTitleEn: text(200).default(""),
  stepsAr: lines(30, 1000),
  stepsEn: lines(30, 1000),
  sections,
  references,
  videoCaptionAr: text(300).default(""),
  videoCaptionEn: text(300).default(""),
  sortOrder: z.coerce.number({ invalid_type_error: "invalidNumber" }).int("invalidNumber").min(-100000, "invalidNumber").max(100000, "invalidNumber").default(0),
});
export type MuseumInput = z.infer<typeof museumSchema>;

/** Accepted video links: uploaded files, files shipped with the site, YouTube, or a direct https video file. */
export function parseVideoLink(raw: string): { kind: "file" | "youtube"; src: string } | null {
  const s = raw.trim();
  if (/^\/(media|museum)\/[A-Za-z0-9._/-]+\.(mp4|webm)$/.test(s) && !s.includes("..")) return { kind: "file", src: s };
  let u: URL;
  try {
    u = new URL(s);
  } catch {
    return null;
  }
  if (u.protocol !== "https:") return null;
  const host = u.hostname.replace(/^www\.|^m\./, "");
  let id: string | null = null;
  if (host === "youtu.be") id = u.pathname.slice(1);
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    id = u.searchParams.get("v") ?? u.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ?? null;
  }
  if (id !== null) return /^[A-Za-z0-9_-]{6,20}$/.test(id) ? { kind: "youtube", src: `https://www.youtube-nocookie.com/embed/${id}` } : null;
  if (/\.(mp4|webm)$/i.test(u.pathname)) return { kind: "file", src: u.toString() };
  return null;
}
