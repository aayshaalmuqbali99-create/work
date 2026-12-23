import "server-only";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { LOCAL, q } from "./db";
import { MAX, TooLarge, putBuffer, readBuffer, remove, sizeOf, sniff } from "./storage";
import { TYPES, applies, type Data, type FileAccess, type RecordType } from "./types";

export type FileRow = { id: string; record_id: string | null; slot: string; name: string; kind: string; mime: string; size: number; key: string; view_key: string | null; access: FileAccess };
export class UploadError extends Error {}

export const cleanName = (n: string) => n.replace(/[\u0000-\u001f\u007f/\\"]/g, " ").trim().slice(-160) || "file";

/** Checks the upload destination before any bytes are accepted. */
export async function checkTarget(recordId: string, slot: string, access: FileAccess) {
  if (access === "local" && !LOCAL) throw new UploadError("Files marked “This computer only” can't be uploaded to the online platform. Open the platform on your own computer to add them.");
  const [r] = await q<{ type: RecordType; data: Data }>("SELECT type, data FROM records WHERE id = $1 AND deleted_at IS NULL", [recordId]);
  const s = r && TYPES[r.type].slots.find((x) => x.key === slot && applies(x.when, r.data));
  if (!s) throw new UploadError("Save the page first, then add the file again.");
  return s;
}

/** Verifies a stored upload, makes a web-size copy of images (without location data) and registers it. */
export async function register(input: { key: string; name: string; recordId: string; slot: string; access: FileAccess }) {
  const slot = await checkTarget(input.recordId, input.slot, input.access);
  const size = await sizeOf(input.key);
  try {
    if (!size) throw new UploadError("The file is empty or did not arrive. Try again.");
    const type = sniff(Buffer.concat([await readBuffer(input.key, { start: 0, end: Math.min(size, 512) - 1 }), Buffer.alloc(16)]).subarray(0, Math.max(16, Math.min(size, 512))), input.name);
    if (!type) throw new UploadError(/\.hei[cf]$/i.test(input.name) ? "HEIC photos can't be shown in browsers. Export the photo as JPEG, then upload it." : "This file type isn't supported. Use JPEG, PNG, WebP, MP4, WebM, PDF, Excel, Word, PowerPoint, CSV or email files.");
    if (slot.accept !== "any" && type.kind !== slot.accept) throw new UploadError(slot.accept === "image" ? "This place accepts photographs only." : "This place accepts videos only.");
    if (size > (type.kind === "image" ? MAX.image : type.kind === "video" ? MAX.video : MAX.other)) throw new TooLarge();
    let view: { key: string; width: number; height: number } | null = null;
    if (type.kind === "image") {
      try {
        const { data, info } = await sharp(await readBuffer(input.key)).rotate().resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true }).webp({ quality: 86 }).toBuffer({ resolveWithObject: true });
        view = { key: `${randomUUID()}.view.webp`, width: info.width, height: info.height };
        await putBuffer(view.key, data);
      } catch {
        throw new UploadError("This photo is damaged or can't be read. Try exporting it again.");
      }
    }
    const id = randomUUID();
    await q(
      `INSERT INTO files (id, record_id, slot, name, kind, mime, size, key, view_key, width, height, access, position)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12, (SELECT coalesce(max(position), 0) + 1 FROM files WHERE record_id = $2))`,
      [id, input.recordId, input.slot, cleanName(input.name), type.kind, type.mime, size, input.key, view?.key ?? null, view?.width ?? null, view?.height ?? null, input.access],
    );
    return id;
  } catch (e) {
    await remove(input.key);
    throw e;
  }
}
