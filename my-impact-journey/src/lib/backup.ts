import "server-only";
import { createWriteStream } from "node:fs";
import { mkdtemp, open as openFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import yauzl from "yauzl";
import yazl from "yazl";
import { LOCAL, q, tx } from "./db";
import { backupSchema, importContent, type Backup } from "./backup-core";
import { UploadError } from "./files";
import { MAX, TooLarge, putStream, read, remove, sizeOf } from "./storage";

export async function exportData(): Promise<Backup> {
  const [settings, years, records, links, files] = await Promise.all([
    q<{ key: string; value: never }>("SELECT key, value FROM settings WHERE key IN ('copy','lists')"),
    q<Backup["years"][number]>("SELECT year, visible, data FROM years ORDER BY year"),
    q<Backup["records"][number]>("SELECT id, type, year, title, data, position, visible FROM records WHERE deleted_at IS NULL ORDER BY type, position"),
    q<{ a: string; b: string }>("SELECT l.a, l.b FROM links l JOIN records x ON x.id = l.a JOIN records y ON y.id = l.b WHERE x.deleted_at IS NULL AND y.deleted_at IS NULL"),
    q<Backup["files"][number]>("SELECT f.id, f.record_id, f.slot, f.name, f.kind, f.mime, f.size, f.key, f.view_key, f.width, f.height, f.caption, f.access, f.position FROM files f JOIN records r ON r.id = f.record_id WHERE r.deleted_at IS NULL"),
  ]);
  const get = (k: string) => settings.find((s) => s.key === k)?.value ?? {};
  return { format: "my-impact-journey", version: 1, exportedAt: new Date().toISOString(), copy: get("copy"), lists: get("lists"), years, records, links: links.map((l) => [l.a, l.b]), files };
}
export async function exportZip(): Promise<Readable> {
  const data = await exportData();
  const zip = new yazl.ZipFile();
  zip.addBuffer(Buffer.from(JSON.stringify(data, null, 1)), "content.json");
  for (const key of data.files.flatMap((f) => [f.key, f.view_key]))
    if (key && (await sizeOf(key)) !== null) zip.addReadStreamLazy(`files/${key}`, { compress: false }, (cb) => void read(key).then((s) => cb(null, s), (e) => cb(e, null as never)));
  zip.end();
  return zip.outputStream as Readable;
}

/** Accepts a full backup (.zip) or a content file (.json). Local-only files are never brought onto a hosted platform. */
export async function importBackup(body: Readable, mode: "replace" | "merge") {
  const dir = await mkdtemp(path.join(tmpdir(), "impact-"));
  const added: string[] = [];
  try {
    const file = path.join(dir, "upload");
    let size = 0;
    await pipeline(body, new Transform({ transform(c, _e, cb) { size += c.length; cb(size > 8 * 1024 ** 3 ? new TooLarge() : null, c); } }), createWriteStream(file));
    const h = await openFile(file);
    const sig = (await h.read(Buffer.alloc(2), 0, 2, 0)).buffer.toString("latin1");
    await h.close();
    const zip = sig === "PK" ? await yauzl.openPromise(file, { autoClose: false }) : null;
    const entries = new Map<string, yauzl.Entry>();
    if (zip) for await (const e of zip.eachEntry()) entries.set(e.fileName, e);
    let raw: unknown;
    try {
      const content = entries.get("content.json");
      if (zip && !content) throw new Error();
      const chunks: Buffer[] = [];
      if (zip && content) for await (const c of await zip.openReadStreamPromise(content)) chunks.push(c as Buffer);
      raw = JSON.parse(zip ? Buffer.concat(chunks).toString("utf8") : await readFile(file, "utf8"));
    } catch {
      throw new UploadError("This isn't a My Impact Journey backup. Choose a .zip or .json file exported from the platform.");
    }
    const parsed = backupSchema.safeParse(raw);
    if (!parsed.success) throw new UploadError(`This backup can't be used: ${parsed.error.issues[0].path.join(" › ")} is not valid. Nothing was changed.`);
    const b = parsed.data;
    const before = b.files.length;
    if (!LOCAL) b.files = b.files.filter((f) => f.access !== "local");
    const kept: Backup["files"] = [];
    for (const f of b.files) {
      for (const key of [f.key, f.view_key]) {
        const e = key ? entries.get(`files/${key}`) : undefined;
        if (key && e && (await sizeOf(key)) === null) {
          await putStream(key, (await zip!.openReadStreamPromise(e)) as Readable, MAX.video);
          added.push(key);
        }
      }
      if ((await sizeOf(f.key)) !== null) kept.push({ ...f, view_key: f.view_key && (await sizeOf(f.view_key)) !== null ? f.view_key : null });
    }
    zip?.close();
    const old = await q<{ key: string; view_key: string | null }>("SELECT key, view_key FROM files");
    await tx((t) => importContent(t, { ...b, files: kept }, mode));
    const live = new Set((await q<{ key: string; view_key: string | null }>("SELECT key, view_key FROM files")).flatMap((f) => [f.key, f.view_key]));
    await remove(...old.flatMap((f) => [f.key, f.view_key]).filter((k) => !live.has(k)));
    return { records: b.records.length, files: kept.length, skipped: before - kept.length };
  } catch (e) {
    await remove(...added);
    throw e;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
