export type V3 = [number, number, number];

export type Shape =
  | { kind: "box"; size: V3 }
  | { kind: "cyl"; r: number; h: number; rTop?: number; seg?: number }
  | { kind: "torus"; r: number; tube: number; arc?: number }
  | { kind: "sphere"; r: number }
  /** Flat rectangle for real photos: faces up by default; set `rot` to face another way ([0,0,0] = front). */
  | { kind: "plane"; size: [number, number] }
  /** Side profile (points as [z, y]) extruded across the width `w` along x — e.g. a sloped instrument case. */
  | { kind: "prism"; pts: [number, number][]; w: number };

export interface MeshSpec {
  shape: Shape;
  pos: V3;
  /** Euler rotation in radians */
  rot?: V3;
  color: string;
  metal?: number;
  rough?: number;
  emissive?: string;
  /** Procedural surface texture drawn in the browser (see textures.ts). */
  texture?: "pcb" | "panel" | "meter" | "grille" | "label";
  /** Clear acrylic / glass look (transparent, does not hide the parts behind it). */
  glass?: boolean;
  /** Real photo applied to the surface (e.g. the device front panel). */
  textureUrl?: string;
}

export interface PartSpec {
  id: string;
  en: string;
  ar: string;
  fnEn: string;
  fnAr: string;
  meshes: MeshSpec[];
  /** Direction and distance the part travels in exploded view (scaled by the distance slider). */
  explode: V3;
  /** Parent part id for the component tree; undefined = top-level assembly part. */
  parent?: string;
}

export interface Archetype {
  key: string;
  en: string;
  ar: string;
  parts: PartSpec[];
  /** Radius used to frame the camera. */
  size: number;
  /** "photos": built from photos of the actual unit (badge says so); default: illustrative device type. */
  basis?: "photos";
}

/** A configured part of a real (GLB) model. `node` is the node name in the GLB file. */
export interface PartInfo {
  id: string;
  node?: string;
  en: string;
  ar: string;
  fnEn: string;
  fnAr: string;
  parent?: string | null;
  /** Explode direction/distance in scene units; null = automatic (away from the model centre). */
  explode: V3 | null;
}

/** What the public viewer shows for a device. */
export type ViewerModel = { type: "illustrative"; key: string } | { type: "verified"; url: string; parts: PartInfo[] };
