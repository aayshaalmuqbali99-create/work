import { randomUUID } from "node:crypto";
import { Readable } from "node:stream";
import { z } from "zod";
import { adminRoute, fail } from "@/lib/api";
import { checkTarget, register } from "@/lib/files";
import { MAX, TooLarge, putStream, uploadUrl, useS3 } from "@/lib/storage";

export const maxDuration = 300;
const target = z.object({ name: z.string().min(1).max(300), recordId: z.string().max(60), slot: z.string().max(40), access: z.enum(["private", "manager", "local"]) });

/** Step 1: ask where to send the file. */
export const POST = (req: Request) =>
  adminRoute(req, async () => {
    const p = target.extend({ size: z.number().positive() }).safeParse(await req.json());
    if (!p.success) return fail(400, "The file is empty or its details are not valid.");
    await checkTarget(p.data.recordId, p.data.slot, p.data.access);
    if (p.data.size > MAX.video) throw new TooLarge();
    if (!useS3) return Response.json({ mode: "stream" });
    const key = randomUUID();
    return Response.json({ mode: "direct", key, url: await uploadUrl(key, p.data.size) });
  });

/** Step 2 on a private server or your own computer: the file itself, streamed to disk. */
export const PUT = (req: Request) =>
  adminRoute(req, async () => {
    const p = target.safeParse(Object.fromEntries(new URL(req.url).searchParams));
    if (!p.success || !req.body) return fail(400, "The file is empty or its details are not valid.");
    await checkTarget(p.data.recordId, p.data.slot, p.data.access);
    const key = randomUUID();
    await putStream(key, Readable.fromWeb(req.body as never), MAX.video);
    return Response.json({ id: await register({ key, ...p.data }) });
  });
