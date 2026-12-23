import { randomUUID } from "node:crypto";
import { Readable } from "node:stream";
import { revalidatePath } from "next/cache";
import sharp from "sharp";
import { adminRoute, fail } from "@/lib/api";
import { currentUser } from "@/lib/auth";
import { BRAND_SLOTS, getBrand, setBrand, type BrandSlot } from "@/lib/brand";
import { putBuffer, read, remove, sizeOf } from "@/lib/storage";

type Ctx = { params: Promise<{ slot: string }> };
const slotOf = async (c: Ctx) => (await c.params).slot;
const valid = (s: string): s is BrandSlot => (BRAND_SLOTS as readonly string[]).includes(s);

export async function GET(_: Request, ctx: Ctx) {
  if (!(await currentUser())) return fail(401, "Sign in first.");
  const slot = await slotOf(ctx);
  const key = valid(slot) ? (await getBrand())[slot] : undefined;
  if (!key || (await sizeOf(key)) === null) return fail(404, "Not set.");
  return new Response(Readable.toWeb(await read(key)) as never, { headers: { "Content-Type": slot === "font" ? "font/woff2" : "image/webp", "Cache-Control": "private, max-age=31536000, immutable" } });
}
export const PUT = (req: Request, ctx: Ctx) =>
  adminRoute(req, async () => {
    const slot = await slotOf(ctx);
    if (!valid(slot)) return fail(404, "Unknown item.");
    const input = Buffer.from(await req.arrayBuffer());
    if (!input.length || input.length > 4 * 1048576) return fail(413, "Use a file smaller than 4 MB.");
    let key = `${randomUUID()}.view.webp`;
    if (slot === "font") {
      const sig = input.toString("latin1", 0, 4);
      if (!["wOF2", "wOFF", "OTTO", "\x00\x01\x00\x00", "true"].includes(sig)) return fail(400, "Upload a WOFF2, WOFF, TTF or OTF font file.");
      key = randomUUID();
      await putBuffer(key, input);
    } else {
      try {
        const box = slot === "portrait" ? 1600 : 900;
        await putBuffer(key, await sharp(input, { density: 300 }).rotate().resize({ width: box, height: box, fit: "inside", withoutEnlargement: true }).webp({ quality: 90 }).toBuffer());
      } catch {
        return fail(400, "This image can't be read. Use PNG, JPEG, WebP or SVG.");
      }
    }
    const b = await getBrand();
    await setBrand({ ...b, [slot]: key });
    await remove(b[slot] ?? null);
    revalidatePath("/", "layout");
    return Response.json({ ok: true });
  });
export const DELETE = (req: Request, ctx: Ctx) =>
  adminRoute(req, async () => {
    const slot = await slotOf(ctx);
    if (!valid(slot)) return fail(404, "Unknown item.");
    const { [slot]: old, ...rest } = await getBrand();
    await setBrand(rest);
    await remove(old ?? null);
    revalidatePath("/", "layout");
    return Response.json({ ok: true });
  });
