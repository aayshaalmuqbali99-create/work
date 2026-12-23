import { list, num, rows, str, type CountSource, type Rec } from "./types";

export const ofYear = (records: Rec[], year: number, type: Rec["type"]) => records.filter((r) => r.year === year && r.type === type);
export function count(records: Rec[], year: number, source: CountSource): number {
  const kpis = ofYear(records, year, "kpi");
  switch (source) {
    case "kpis": return kpis.length;
    case "indicators": return kpis.reduce((n, k) => n + rows(k.data, "indicators").length, 0);
    case "areas": return ofYear(records, year, "area").length;
    case "platforms": return ofYear(records, year, "project").filter((p) => str(p.data, "format") === "Digital platform").length;
    case "recognitions": return ofYear(records, year, "recognition").length;
    case "projects": return ofYear(records, year, "project").length;
    case "objectives": return ofYear(records, year, "objective").length;
    case "initiatives": return ofYear(records, year, "initiative").length;
    case "development": return ofYear(records, year, "development").length;
    case "manual": return 0;
  }
}
export const totalWeight = (kpis: Rec[]) => Math.round(kpis.reduce((n, k) => n + (num(k.data, "weight") ?? 0), 0) * 100) / 100;
/** Weighted achievement, only when every KPI has a figure and weights total 100. Otherwise null: no partial claims. */
export function weightedAchievement(kpis: Rec[]): number | null {
  if (!kpis.length || totalWeight(kpis) !== 100 || kpis.some((k) => num(k.data, "achievement") === null)) return null;
  return Math.round(kpis.reduce((n, k) => n + (num(k.data, "weight")! * num(k.data, "achievement")!) / 100, 0) * 10) / 10;
}
export type Digest = { heading: string; items: { text: string; month?: string }[] }[];
const DIGEST = [["accomplishments", "Accomplishments"], ["activities", "Completed activities"], ["extra", "Additional responsibilities"], ["milestones", "Projects and milestones"], ["challenges", "Challenges"], ["lessons", "Lessons learned"]] as const;
/** Builds a monthly or quarterly summary strictly from what was recorded. */
export function digest(entries: Rec[], withMonth: boolean): Digest {
  return DIGEST.map(([key, heading]) => ({
    heading,
    items: entries.flatMap((e) => list(e.data, key).map((text) => ({ text, month: withMonth ? str(e.data, "month") : undefined }))),
  })).filter((g) => g.items.length);
}
/** Latest recorded progress for each KPI in the period. */
export function kpiProgress(entries: Rec[]) {
  const last = new Map<string, { title: string; progress: number | null; note: string; month: string }>();
  for (const e of entries) for (const r of rows(e.data, "kpis")) if (str(r, "title")) last.set(str(r, "title"), { title: str(r, "title"), progress: num(r, "progress"), note: str(r, "note"), month: str(e.data, "month") });
  return [...last.values()];
}
