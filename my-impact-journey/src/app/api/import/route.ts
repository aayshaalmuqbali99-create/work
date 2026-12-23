import { Readable } from "node:stream";
import { revalidatePath } from "next/cache";
import { adminRoute, fail } from "@/lib/api";
import { importBackup } from "@/lib/backup";

export const maxDuration = 300;
export const PUT = (req: Request) =>
  adminRoute(req, async () => {
    if (!req.body) return fail(400, "Choose a backup file.");
    const out = await importBackup(Readable.fromWeb(req.body as never), new URL(req.url).searchParams.get("mode") === "replace" ? "replace" : "merge");
    revalidatePath("/", "layout");
    return Response.json(out);
  });
