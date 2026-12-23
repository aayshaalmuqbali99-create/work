import { z } from "zod";
import { cleanData, cleanTitle, yearNumber, yearSchema } from "./clean";
import { DEFAULT_COPY } from "./copy";
import { DEFAULT_LISTS, RECORD_TYPES, type Data } from "./types";
import type { Q } from "./db";

const id = z.string().regex(/^[a-zA-Z0-9-]{1,60}$/);
const fileKey = z.string().regex(/^[a-f0-9-]{36}(\.view\.webp)?$/);
export const backupSchema = z.object({
  format: z.literal("my-impact-journey"),
  version: z.literal(1),
  exportedAt: z.string().optional(),
  copy: z.record(z.string(), z.string().max(600)).default({}),
  lists: z.record(z.string(), z.array(z.string().trim().min(1).max(120)).max(100)).default({}),
  years: z.array(z.object({ year: yearNumber, visible: z.boolean(), data: yearSchema })),
  records: z.array(z.object({ id, type: z.enum(RECORD_TYPES), year: yearNumber.nullable(), title: z.string(), data: z.record(z.string(), z.unknown()), position: z.number().int(), visible: z.boolean() })),
  links: z.array(z.tuple([id, id])).default([]),
  files: z.array(z.object({
    id, record_id: id, slot: z.string().max(40), name: z.string().max(200), kind: z.enum(["image", "video", "pdf", "sheet", "document"]), mime: z.string().regex(/^[\w.+-]+\/[\w.+-]+$/), size: z.number(),
    key: fileKey, view_key: fileKey.nullable(), width: z.number().nullable(), height: z.number().nullable(), caption: z.string().max(500), access: z.enum(["private", "manager", "local"]), position: z.number().int(),
  })).default([]),
});
export type Backup = z.infer<typeof backupSchema>;

/** Writes a backup into the database. "replace" clears existing content first; user accounts are never touched. */
export async function importContent(q: Q, b: Backup, mode: "replace" | "merge") {
  if (mode === "replace") {
    await q("DELETE FROM records");
    await q("DELETE FROM years");
  }
  const upsert = "ON CONFLICT (key) DO UPDATE SET value = excluded.value";
  const copy = Object.fromEntries(Object.entries(b.copy).filter(([k]) => k in DEFAULT_COPY));
  const lists = Object.fromEntries(Object.entries(b.lists).filter(([k]) => k in DEFAULT_LISTS));
  await q(`INSERT INTO settings VALUES ('copy', $1::jsonb) ${upsert}`, [JSON.stringify(copy)]);
  await q(`INSERT INTO settings VALUES ('lists', $1::jsonb) ${upsert}`, [JSON.stringify(lists)]);
  for (const y of b.years) await q("INSERT INTO years (year, visible, data) VALUES ($1,$2,$3::jsonb) ON CONFLICT (year) DO UPDATE SET visible = excluded.visible, data = excluded.data", [y.year, y.visible, JSON.stringify(y.data)]);
  for (const r of b.records)
    await q(
      `INSERT INTO records (id, type, year, title, data, position, visible) VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7)
       ON CONFLICT (id) DO UPDATE SET year = excluded.year, title = excluded.title, data = excluded.data, position = excluded.position, visible = excluded.visible, updated_at = now(), deleted_at = NULL`,
      [r.id, r.type, r.year, cleanTitle(r.title) || "Untitled", JSON.stringify(cleanData(r.type, r.data as Data)), r.position, r.visible],
    );
  const known = new Set((await q<{ id: string }>("SELECT id FROM records")).map((r) => r.id));
  for (const [x, y] of b.links) if (x !== y && known.has(x) && known.has(y)) await q("INSERT INTO links (a, b) VALUES ($1,$2) ON CONFLICT DO NOTHING", [x, y].sort(byCode));
  for (const f of b.files)
    if (known.has(f.record_id))
      await q(
        `INSERT INTO files (id, record_id, slot, name, kind, mime, size, key, view_key, width, height, caption, access, position)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
         ON CONFLICT (id) DO UPDATE SET record_id = excluded.record_id, slot = excluded.slot, name = excluded.name, caption = excluded.caption, access = excluded.access, position = excluded.position`,
        [f.id, f.record_id, f.slot, f.name, f.kind, f.mime, f.size, f.key, f.view_key, f.width, f.height, f.caption, f.access, f.position],
      );
}
/** Matches the database's CHECK (a < b) under the "C" collation. */
export const byCode = (x: string, y: string) => (x < y ? -1 : x > y ? 1 : 0);
