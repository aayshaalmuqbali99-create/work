import "server-only";
import { createReadStream, createWriteStream } from "node:fs";
import { mkdir, open, rename, rm, stat } from "node:fs/promises";
import path from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { S3Client } from "@aws-sdk/client-s3";
import { DATA_DIR } from "./db";
import type { FileKind } from "./types";

/**
 * Private file storage. Nothing here has a public address: files are only ever read through
 * /api/files/<id>, which checks who is asking.
 *  - Local disk (default): DATA_DIR/files
 *  - Private S3-compatible bucket when S3_BUCKET is set (needed on Vercel). Browsers then upload
 *    straight to the bucket with a link that works once for 15 minutes, so large videos work too.
 */
export const useS3 = !!process.env.S3_BUCKET;
const ROOT = path.join(DATA_DIR, "files");
const KEY = /^[a-f0-9-]{36}(\.view\.webp)?(\.part)?$/;
const diskPath = (key: string) => {
  if (!KEY.test(key)) throw new Error("Invalid file key");
  return path.join(ROOT, key);
};

let client: S3Client | null = null;
async function s3() {
  const sdk = await import("@aws-sdk/client-s3");
  client ??= new sdk.S3Client({
    region: process.env.S3_REGION || "auto",
    endpoint: process.env.S3_ENDPOINT || undefined,
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
    requestChecksumCalculation: "WHEN_REQUIRED",
    credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID ?? "", secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "" },
  });
  return { sdk, client, Bucket: process.env.S3_BUCKET! };
}

export const MAX: Record<"image" | "video" | "other", number> = { image: 40 * 1048576, video: 2048 * 1048576, other: 100 * 1048576 };
export class TooLarge extends Error {}

export async function putStream(key: string, body: Readable, max: number): Promise<number> {
  const target = diskPath(key);
  await mkdir(ROOT, { recursive: true });
  let size = 0;
  const count = new Transform({
    transform(chunk, _enc, cb) {
      size += chunk.length;
      cb(size > max ? new TooLarge() : null, chunk);
    },
  });
  const part = diskPath(`${key}.part`);
  try {
    await pipeline(body, count, createWriteStream(part));
    if (useS3) {
      const { sdk, client, Bucket } = await s3();
      await client.send(new sdk.PutObjectCommand({ Bucket, Key: key, Body: createReadStream(part), ContentLength: size }));
      await rm(part);
    } else await rename(part, target);
  } catch (e) {
    await rm(part, { force: true });
    throw e;
  }
  return size;
}
export async function putBuffer(key: string, data: Buffer) {
  if (useS3) {
    const { sdk, client, Bucket } = await s3();
    await client.send(new sdk.PutObjectCommand({ Bucket, Key: key, Body: data }));
  } else {
    const target = diskPath(key);
    await mkdir(ROOT, { recursive: true });
    const h = await open(target, "w");
    await h.writeFile(data);
    await h.close();
  }
}
export async function uploadUrl(key: string, size: number) {
  const { sdk, client, Bucket } = await s3();
  const { getSignedUrl } = await import("@aws-sdk/s3-request-presigner");
  return getSignedUrl(client, new sdk.PutObjectCommand({ Bucket, Key: key, ContentLength: size }), { expiresIn: 900 });
}
export async function sizeOf(key: string): Promise<number | null> {
  try {
    if (useS3) {
      const { sdk, client, Bucket } = await s3();
      return (await client.send(new sdk.HeadObjectCommand({ Bucket, Key: key }))).ContentLength ?? null;
    }
    return (await stat(diskPath(key))).size;
  } catch {
    return null;
  }
}
export async function read(key: string, range?: { start: number; end: number }): Promise<Readable> {
  if (useS3) {
    const { sdk, client, Bucket } = await s3();
    const r = await client.send(new sdk.GetObjectCommand({ Bucket, Key: key, Range: range && `bytes=${range.start}-${range.end}` }));
    return r.Body as Readable;
  }
  return createReadStream(diskPath(key), range);
}
export async function readBuffer(key: string, range?: { start: number; end: number }) {
  const chunks: Buffer[] = [];
  for await (const c of await read(key, range)) chunks.push(c as Buffer);
  return Buffer.concat(chunks);
}
export async function remove(...keys: (string | null)[]) {
  for (const key of keys) {
    if (!key) continue;
    try {
      if (useS3) {
        const { sdk, client, Bucket } = await s3();
        await client.send(new sdk.DeleteObjectCommand({ Bucket, Key: key }));
      } else await rm(diskPath(key), { force: true });
    } catch (e) {
      console.error("Could not delete stored file", e);
    }
  }
}

/** Decides the type from the file's own bytes; the name only separates Office formats that share a container. */
export function sniff(head: Buffer, name: string): { kind: FileKind; mime: string } | null {
  const ext = name.toLowerCase().split(".").pop() ?? "";
  const ascii = head.toString("latin1");
  if (head.readUInt32BE(0) === 0x89504e47) return { kind: "image", mime: "image/png" };
  if (head[0] === 0xff && head[1] === 0xd8) return { kind: "image", mime: "image/jpeg" };
  if (ascii.startsWith("GIF8")) return { kind: "image", mime: "image/gif" };
  if (ascii.startsWith("RIFF") && ascii.slice(8, 12) === "WEBP") return { kind: "image", mime: "image/webp" };
  if (ascii.slice(4, 8) === "ftyp") {
    const brand = ascii.slice(8, 12);
    if (/^avi[fs]/.test(brand)) return { kind: "image", mime: "image/avif" };
    if (/^(hei|hev|mif)/.test(brand)) return null; // HEIC: browsers cannot show it
    return { kind: "video", mime: brand.startsWith("qt") ? "video/quicktime" : "video/mp4" };
  }
  if (head.readUInt32BE(0) === 0x1a45dfa3) return { kind: "video", mime: "video/webm" };
  if (ascii.startsWith("%PDF-")) return { kind: "pdf", mime: "application/pdf" };
  if (ascii.startsWith("PK\x03\x04")) {
    if (ext === "xlsx") return { kind: "sheet", mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" };
    if (ext === "docx") return { kind: "document", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" };
    if (ext === "pptx") return { kind: "document", mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation" };
    return null;
  }
  if (head.readUInt32BE(0) === 0xd0cf11e0) {
    const old: Record<string, string> = { xls: "application/vnd.ms-excel", doc: "application/msword", ppt: "application/vnd.ms-powerpoint", msg: "application/vnd.ms-outlook" };
    return old[ext] ? { kind: "document", mime: old[ext] } : null;
  }
  if (["csv", "txt", "eml"].includes(ext) && !head.includes(0)) return { kind: ext === "csv" ? "sheet" : "document", mime: ext === "eml" ? "message/rfc822" : ext === "csv" ? "text/csv" : "text/plain" };
  return null;
}
