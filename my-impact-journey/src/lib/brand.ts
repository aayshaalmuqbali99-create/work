import "server-only";
import { q } from "./db";
import type { Brand } from "./content";

export const BRAND_SLOTS = ["logo", "logoWhite", "font", "portrait"] as const;
export type BrandSlot = (typeof BRAND_SLOTS)[number];
export async function getBrand(): Promise<Brand> {
  return (await q<{ value: Brand }>("SELECT value FROM settings WHERE key = 'brand'"))[0]?.value ?? {};
}
export const setBrand = (b: Brand) => q("INSERT INTO settings VALUES ('brand', $1::jsonb) ON CONFLICT (key) DO UPDATE SET value = excluded.value", [JSON.stringify(b)]);
