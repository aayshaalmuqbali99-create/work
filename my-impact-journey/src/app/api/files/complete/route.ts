import { z } from "zod";
import { adminRoute, fail } from "@/lib/api";
import { q } from "@/lib/db";
import { register } from "@/lib/files";

export const maxDuration = 300;
/** Step 3 with bucket storage: check and register a file the browser sent straight to the bucket. */
export const POST = (req: Request) =>
  adminRoute(req, async () => {
    const p = z.object({ key: z.string().uuid(), name: z.string().min(1).max(300), recordId: z.string().max(60), slot: z.string().max(40), access: z.enum(["private", "manager", "local"]) }).safeParse(await req.json());
    if (!p.success) return fail(400, "The upload details are not valid.");
    if ((await q("SELECT 1 FROM files WHERE key = $1", [p.data.key])).length) return fail(409, "This file was already added.");
    return Response.json({ id: await register(p.data) });
  });
