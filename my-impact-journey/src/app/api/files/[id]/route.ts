import { Readable } from "node:stream";
import { fail } from "@/lib/api";
import { currentUser } from "@/lib/auth";
import { fileApproved } from "@/lib/content";
import { q } from "@/lib/db";
import type { FileRow } from "@/lib/files";
import { read, readBuffer, sizeOf } from "@/lib/storage";

export const maxDuration = 300;
const INLINE = /^(image\/(png|jpeg|gif|webp|avif)|video\/(mp4|webm|quicktime)|application\/pdf)$/;

/** The only way to read an uploaded file. Managers receive approved files on visible pages; anyone else gets 404. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return fail(401, "Sign in to open this file.");
  const { id } = await params;
  const [f] = await q<FileRow & { ok: boolean }>(
    `SELECT f.*, (r.visible AND r.deleted_at IS NULL AND coalesce(y.visible, true)) AS ok FROM files f JOIN records r ON r.id = f.record_id LEFT JOIN years y ON y.year = r.year WHERE f.id = $1`, [id]);
  if (!f || (user.role !== "admin" && !(f.ok && fileApproved(f.access)))) return fail(404, "This file isn't available.");
  const url = new URL(req.url);
  if (url.searchParams.has("sheet")) return sheet(f);

  const download = url.searchParams.has("download");
  // Managers always get the web copy of a photo: the original can carry location data.
  const web = !!f.view_key && !(download && user.role === "admin");
  const key = web ? f.view_key! : f.key;
  const mime = web ? "image/webp" : f.mime;
  const size = await sizeOf(key);
  if (size === null) return fail(404, "The stored file is missing. Upload it again or restore a full backup.");
  const inline = !download && INLINE.test(mime);
  const name = web && download ? f.name.replace(/\.\w+$/, "") + ".webp" : f.name;
  const headers: Record<string, string> = {
    "Content-Type": inline || download ? mime : "application/octet-stream",
    "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(name)}`,
    "Cache-Control": "private, no-cache",
    ETag: `"${key}"`,
    "Accept-Ranges": "bytes",
  };
  if (req.headers.get("if-none-match") === headers.ETag) return new Response(null, { status: 304, headers });
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") ?? "");
  if (m && (m[1] || m[2])) {
    const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
    const end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
    if (start > end || start >= size) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    return new Response(Readable.toWeb(await read(key, { start, end })) as never, { status: 206, headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) } });
  }
  return new Response(Readable.toWeb(await read(key)) as never, { headers: { ...headers, "Content-Length": String(size) } });
}

/** First rows of a spreadsheet, for on-screen preview. */
async function sheet(f: FileRow) {
  if (f.kind !== "sheet" || f.size > 15 * 1048576) return fail(400, "This spreadsheet is too large to preview. Download it instead.");
  try {
    const buffer = await readBuffer(f.key);
    if (f.mime === "text/csv") return Response.json({ sheets: [{ name: f.name, rows: parseCsv(buffer.toString("utf8")).slice(0, 200) }] });
    const { default: readXlsx } = await import("read-excel-file/node");
    const sheets = await readXlsx(buffer);
    return Response.json({ sheets: sheets.slice(0, 8).map((s) => ({ name: s.sheet, rows: s.data.slice(0, 200).map((r) => r.slice(0, 40).map((c) => (c instanceof Date ? c.toISOString().slice(0, 10) : c === null ? "" : String(c)))) })) });
  } catch (e) {
    console.error(e);
    return fail(422, "This spreadsheet can't be previewed. Download it instead.");
  }
}
function parseCsv(text: string) {
  const out: string[][] = [[""]];
  let quoted = false;
  for (let i = 0; i < text.length && out.length <= 201; i++) {
    const c = text[i], row = out[out.length - 1];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { row[row.length - 1] += '"'; i++; }
      else if (c === '"') quoted = false;
      else row[row.length - 1] += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") row.push("");
    else if (c === "\n") out.push([""]);
    else if (c !== "\r") row[row.length - 1] += c;
  }
  return out.filter((r) => r.some(Boolean));
}
