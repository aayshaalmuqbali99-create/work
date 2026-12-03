import { cookies } from "next/headers";
import { ACCESS_COOKIE, accessToken } from "@/lib/site-access";
import { buildDevicesWorkbook, xlsxResponse } from "@/features/export/devices-xlsx";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Public Excel export: only the devices visitors can already see. No login needed. */
export async function GET(req: Request) {
  // Respect the optional private-preview password (SITE_PASSWORD), like every public page.
  const sitePassword = process.env.SITE_PASSWORD;
  if (sitePassword && (await cookies()).get(ACCESS_COOKIE)?.value !== (await accessToken(sitePassword))) {
    return new Response("Forbidden", { status: 403 });
  }
  return xlsxResponse(await buildDevicesWorkbook(new URL(req.url).origin, true), "omantel-assets-devices");
}
