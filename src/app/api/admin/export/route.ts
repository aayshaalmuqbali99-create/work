import { AuthError, requireUser } from "@/lib/auth/guard";
import { buildDevicesWorkbook, xlsxResponse } from "@/features/export/devices-xlsx";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Full Excel export (all statuses) for control panel users. */
export async function GET(req: Request) {
  try {
    await requireUser();
  } catch (e) {
    if (e instanceof AuthError) return new Response("Unauthorized", { status: 401 });
    throw e;
  }
  return xlsxResponse(await buildDevicesWorkbook(new URL(req.url).origin, false), "omantel-assets");
}
