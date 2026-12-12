import "server-only";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import sharp from "sharp";

/**
 * File storage with two interchangeable back-ends. Stored URLs are always `/media/<key>` and are
 * served by src/app/media/[...path]/route.ts, so switching back-end never changes saved links.
 *
 *  - Local disk (default): files under UPLOAD_DIR. For one server with a persistent disk (VPS / Docker volume).
 *  - S3-compatible object storage (Cloudflare R2, AWS S3, DigitalOcean Spaces, MinIO): set S3_BUCKET and
 *    credentials. Required on Vercel, whose file system is not persistent.
 */
export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || "./uploads");
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const MAX_MODEL_BYTES = 30 * 1024 * 1024;
/** Vercel limits one request to ~4.5 MB, so uploaded videos must stay below this; longer videos go in as a link. */
export const MAX_VIDEO_BYTES = 4 * 1024 * 1024;
const ALLOWED = new Set(["jpeg", "png", "webp"]);
const useS3 = !!process.env.S3_BUCKET;

export class UploadError extends Error {
  constructor(public code: "TOO_LARGE" | "BAD_TYPE" | "EMPTY") {
    super(code);
  }
}

let s3Client: import("@aws-sdk/client-s3").S3Client | null = null;
async function s3() {
  const sdk = await import("@aws-sdk/client-s3");
  s3Client ??= new sdk.S3Client({
    region: process.env.S3_REGION || "auto",
    endpoint: process.env.S3_ENDPOINT || undefined,
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
    credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID ?? "", secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "" },
  });
  return { sdk, client: s3Client, bucket: process.env.S3_BUCKET! };
}

/** Keys look like "devices/<uuid>.webp" — only these characters are ever accepted. */
const KEY_RE = /^[a-z0-9-]+\/[a-f0-9-]+\.(webp|jpg|jpeg|png|glb|mp4|webm)$/;

function localPath(key: string) {
  const file = path.resolve(UPLOAD_DIR, key);
  if (!file.startsWith(UPLOAD_DIR + path.sep)) throw new Error("bad key");
  return file;
}

async function put(key: string, data: Buffer, contentType: string) {
  if (useS3) {
    const { sdk, client, bucket } = await s3();
    await client.send(new sdk.PutObjectCommand({ Bucket: bucket, Key: key, Body: data, ContentType: contentType }));
  } else {
    const file = localPath(key);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, data);
  }
  return `/media/${key}`;
}

/** Read a stored file by key; null when missing or the key is not valid. */
export async function readStored(key: string): Promise<Buffer | null> {
  if (!KEY_RE.test(key)) return null;
  try {
    if (useS3) {
      const { sdk, client, bucket } = await s3();
      const res = await client.send(new sdk.GetObjectCommand({ Bucket: bucket, Key: key }));
      return res.Body ? Buffer.from(await res.Body.transformToByteArray()) : null;
    }
    return await readFile(localPath(key));
  } catch {
    return null;
  }
}

/** Delete a stored file given its `/media/...` URL. Silently ignores anything else. */
export async function deleteStored(url: string) {
  const key = url.startsWith("/media/") ? url.slice("/media/".length) : "";
  if (!KEY_RE.test(key)) return;
  try {
    if (useS3) {
      const { sdk, client, bucket } = await s3();
      await client.send(new sdk.DeleteObjectCommand({ Bucket: bucket, Key: key }));
    } else {
      await unlink(localPath(key));
    }
  } catch {
    /* already gone */
  }
}

/** Validates by decoding the actual bytes (not the file name or MIME header), re-encodes to WebP (strips metadata). */
export async function saveImage(file: File, folder = "devices"): Promise<{ url: string; width: number; height: number }> {
  if (!file || file.size === 0) throw new UploadError("EMPTY");
  if (file.size > MAX_IMAGE_BYTES) throw new UploadError("TOO_LARGE");
  const input = Buffer.from(await file.arrayBuffer());
  let meta;
  try {
    meta = await sharp(input).metadata();
  } catch {
    throw new UploadError("BAD_TYPE");
  }
  if (!meta.format || !ALLOWED.has(meta.format)) throw new UploadError("BAD_TYPE");
  const { data, info } = await sharp(input).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality: 85 }).toBuffer({ resolveWithObject: true });
  const url = await put(`${folder}/${randomUUID()}.webp`, data, "image/webp");
  return { url, width: info.width, height: info.height };
}

/** Folders whose files are private: served to signed-in admins only (see the /media route). */
export const PRIVATE_FOLDERS = ["contributions"];
export const isPrivateKey = (key: string) => PRIVATE_FOLDERS.some((f) => key.startsWith(`${f}/`));

/** Copy a stored file (by its `/media/...` URL) into another folder, e.g. a private upload into the public museum. */
export async function copyStored(url: string, folder: string): Promise<string | null> {
  const key = url.startsWith("/media/") ? url.slice("/media/".length) : "";
  const data = await readStored(key);
  if (!data) return null;
  const ext = key.split(".").pop()!;
  const types: Record<string, string> = { webp: "image/webp", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png" };
  return put(`${folder}/${randomUUID()}.${ext}`, data, types[ext] ?? "application/octet-stream");
}

/** Store an already-validated binary file (e.g. a GLB). */
export async function saveBinary(data: Buffer, folder: string, ext: string): Promise<{ url: string }> {
  const types: Record<string, string> = { glb: "model/gltf-binary" };
  return { url: await put(`${folder}/${randomUUID()}.${ext}`, data, types[ext] ?? "application/octet-stream") };
}

/** Video upload (MP4 or WebM), checked by its file signature, not its name. */
export async function saveVideo(file: File, folder = "museum"): Promise<{ url: string }> {
  if (!file || file.size === 0) throw new UploadError("EMPTY");
  if (file.size > MAX_VIDEO_BYTES) throw new UploadError("TOO_LARGE");
  const data = Buffer.from(await file.arrayBuffer());
  const isMp4 = data.length > 12 && data.toString("latin1", 4, 8) === "ftyp";
  const isWebm = data.length > 4 && data.readUInt32BE(0) === 0x1a45dfa3;
  if (!isMp4 && !isWebm) throw new UploadError("BAD_TYPE");
  const ext = isMp4 ? "mp4" : "webm";
  return { url: await put(`${folder}/${randomUUID()}.${ext}`, data, `video/${ext}`) };
}
