import path from "node:path";
import { isPrivateKey, readStored } from "@/lib/storage";
import { getCurrentUser } from "@/lib/auth/session";

const TYPES: Record<string, string> = {
  ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
  ".glb": "model/gltf-binary", ".mp4": "video/mp4", ".webm": "video/webm",
};

/**
 * Serves uploaded files from local disk or S3-compatible storage (see src/lib/storage.ts).
 * File names are random UUIDs, so responses are cached for a year by browsers and CDNs.
 * Byte ranges are supported so videos can be played and seeked (required by Safari).
 */
export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const key = (await params).path.join("/");
  const type = TYPES[path.extname(key).toLowerCase()];
  // Employee contributions stay private until an admin copies them into the museum.
  const priv = isPrivateKey(key);
  if (priv && (await getCurrentUser())?.role !== "ADMIN") return new Response("Not found", { status: 404 });
  const data = type ? await readStored(key) : null;
  if (!data) return new Response("Not found", { status: 404 });
  const headers: Record<string, string> = {
    "Content-Type": type,
    "Cache-Control": priv ? "private, max-age=3600" : "public, max-age=31536000, s-maxage=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
    "Accept-Ranges": "bytes",
  };
  const range = req.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/);
  if (range && (range[1] || range[2])) {
    const size = data.length;
    let start = range[1] ? Number(range[1]) : size - Number(range[2]);
    let end = range[1] && range[2] ? Number(range[2]) : size - 1;
    start = Math.max(0, start);
    end = Math.min(size - 1, end);
    if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    return new Response(new Uint8Array(data.subarray(start, end + 1)), {
      status: 206,
      headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) },
    });
  }
  return new Response(new Uint8Array(data), { headers: { ...headers, "Content-Length": String(data.length) } });
}
