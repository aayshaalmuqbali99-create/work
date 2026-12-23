/** Small helpers for showing records; safe on client and server. */
import { str, type FileView, type Rec } from "./types";

export function hrefOf(r: Rec): string {
  if (r.type === "kpi") return `/y/${r.year}/kpi/${r.id}`;
  if (r.type === "area") return `/y/${r.year}/area/${r.id}`;
  if (r.type === "project") return `/projects/${r.id}`;
  return r.year ? `/y/${r.year}` : "/";
}
const VISUAL = ["gallery", "screenshot", "after", "behind", "mobile"];
const own = (r: Rec) => VISUAL.flatMap((s) => r.files.filter((f) => f.slot === s && f.kind === "image"))[0];
/** First photograph of a record, or of a project linked to it. */
export function cover(r: Rec, byId: Map<string, Rec>): FileView | undefined {
  return own(r) ?? r.links.map((l) => byId.get(l)).filter((x) => x?.type === "project").map((x) => own(x!)).find(Boolean);
}
export const related = (r: Rec, byId: Map<string, Rec>, type: Rec["type"]) => r.links.map((l) => byId.get(l)).filter((x): x is Rec => x?.type === type).sort((a, b) => a.position - b.position);
export const slot = (r: Rec, ...keys: string[]) => r.files.filter((f) => keys.includes(f.slot));
export const isPlatform = (r: Rec) => str(r.data, "format") === "Digital platform";
