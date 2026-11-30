import type { PartInfo } from "@/components/viewer3d/types";

export type CategoryKey = "electronics" | "electrical" | "telecom" | "microscopy" | "soldering" | "automation" | "laboratory";
export type Condition = "unverified" | "new" | "used";

export interface Device {
  slug: string;
  itemNos: number[];
  category: CategoryKey | null;
  /** Illustrative 3D device-type model key, or null when no 3D model is assigned. */
  archetype: string | null;
  brand: string | null;
  model: string | null;
  nameEn: string;
  nameAr: string;
  descEn: string;
  descAr: string;
  usesEn: string[];
  usesAr: string[];
  benefitsEn: string[];
  benefitsAr: string[];
  specsEn: string[];
  specsAr: string[];
  quantity: number;
  condition: Condition;
  /** Estimated price of a comparable NEW unit — never a selling price. */
  indicativeNewUnitPriceOMR: number | null;
  photo: { src: string; width: number; height: number } | null;
  /** All photos (first = main photo). */
  gallery: { src: string; width: number; height: number }[];
  /** Published, verified real 3D model of this device (takes priority over the illustrative archetype). */
  model3d: { url: string; parts: PartInfo[] } | null;
}

/** Bilingual view of a device for the current locale. */
export interface LocalizedDevice extends Device {
  name: string;
  altName: string;
  desc: string;
  uses: string[];
  benefits: string[];
  /** Localised specification rows (label/value). */
  specs: { label: string; value: string }[];
  /** Device-type names and synonyms used by search. */
  searchText: string;
}
