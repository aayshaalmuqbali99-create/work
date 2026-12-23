import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { LOCAL, q } from "./db";
import { requireUser } from "./auth";
import { PREVIEW_COOKIE } from "./constants";
import { DEFAULT_COPY, type Copy } from "./copy";
import { DEFAULT_LISTS, TYPES, applies, type Data, type FileAccess, type FileKind, type FileView, type Lists, type Rec, type RecordType, type Year, type YearData } from "./types";

type RecordRow = { id: string; type: RecordType; year: number | null; title: string; data: Data; position: number; visible: boolean; updated_at: Date };
type FileRow = { id: string; record_id: string | null; slot: string; name: string; kind: FileKind; mime: string; size: number; width: number | null; height: number | null; caption: string; access: FileAccess; position: number };
export type World = { years: Year[]; records: Rec[]; copy: Copy; lists: Lists; brand: Brand };
export type Brand = { logo?: string; logoWhite?: string; font?: string; portrait?: string };

const fileView = (f: FileRow): FileView => ({ id: f.id, recordId: f.record_id, slot: f.slot, name: f.name, kind: f.kind, mime: f.mime, size: f.size, width: f.width, height: f.height, caption: f.caption, access: f.access, position: f.position });

/**
 * The one place that decides what a reader receives. `approvedOnly` is what managers see:
 * visible years and records, and files approved for managers (plus "this computer only" files when running locally).
 */
const load = cache(async (approvedOnly: boolean): Promise<World> => {
  const [settings, years, records, links, files] = await Promise.all([
    q<{ key: string; value: unknown }>("SELECT key, value FROM settings"),
    q<{ year: number; visible: boolean; data: YearData }>("SELECT year, visible, data FROM years ORDER BY year"),
    q<RecordRow>("SELECT id, type, year, title, data, position, visible, updated_at FROM records WHERE deleted_at IS NULL ORDER BY position, updated_at"),
    q<{ a: string; b: string }>("SELECT a, b FROM links"),
    q<FileRow>("SELECT id, record_id, slot, name, kind, mime, size, width, height, caption, access, position FROM files ORDER BY position, created_at"),
  ]);
  const setting = <T,>(k: string) => settings.find((s) => s.key === k)?.value as T | undefined;
  const okYears = years.filter((y) => !approvedOnly || y.visible);
  const yearSet = new Set(okYears.map((y) => y.year));
  const ok = records.filter((r) => !approvedOnly || (r.visible && (r.year === null || yearSet.has(r.year))));
  const byId = new Map<string, Rec>(ok.map((r) => [r.id, { id: r.id, type: r.type, year: r.year, title: r.title, data: r.data, position: r.position, visible: r.visible, updatedAt: new Date(r.updated_at).toISOString(), files: [], links: [] }]));
  for (const { a, b } of links) {
    if (!byId.has(a) || !byId.has(b)) continue;
    byId.get(a)!.links.push(b);
    byId.get(b)!.links.push(a);
  }
  for (const f of files) {
    const r = f.record_id ? byId.get(f.record_id) : undefined;
    if (!r || (approvedOnly && !fileApproved(f.access))) continue;
    if (!applies(TYPES[r.type].slots.find((s) => s.key === f.slot)?.when, r.data)) continue;
    r.files.push(fileView(f));
  }
  return {
    years: okYears,
    records: [...byId.values()],
    copy: { ...DEFAULT_COPY, ...setting<Partial<Copy>>("copy") },
    lists: { ...DEFAULT_LISTS, ...setting<Partial<Lists>>("lists") },
    brand: setting<Brand>("brand") ?? {},
  };
});

export const fileApproved = (a: FileAccess) => a === "manager" || (a === "local" && LOCAL);

/** What the current person sees on the portfolio pages. `edit` is true only for the administrator's own view. */
export const view = cache(async () => {
  const user = await requireUser();
  const preview = (await cookies()).get(PREVIEW_COOKIE)?.value === "manager";
  const edit = user.role === "admin" && !preview;
  return { user, edit, preview: user.role === "admin" && preview, ...(await load(!edit)) };
});
/** Presentation mode always shows approved content only, whoever presents. */
export const approvedView = cache(async () => ({ user: await requireUser(), ...(await load(true)) }));
/** Workspace pages; the caller has already required an administrator. */
export const adminView = () => load(false);

/** Copy, logo and font for the shell, also used before sign-in (name and content are not exposed there). */
export const signedOutCopy = cache(async () => {
  const rows = await q<{ value: Partial<Copy> }>("SELECT value FROM settings WHERE key = 'copy'");
  const c = { ...DEFAULT_COPY, ...rows[0]?.value };
  return { platform: c.platform, tagline: c.tagline };
});
