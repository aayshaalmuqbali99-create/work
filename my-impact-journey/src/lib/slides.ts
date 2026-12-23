import type { Copy } from "./copy";
import { ofYear } from "./stats";
import type { Rec, SectionKey, Year } from "./types";

export type Slide = { id: string; kind: "open" | "numbers" | "kpis" | "kpi" | "areas" | "area" | "behind" | "goals" | "roadmap" | "journal" | "beyond" | "next" | "close"; chapter: string; title: string; seconds: number; rec?: string; type?: "objective" | "development" };

/** Order follows the year's own section order. Timings add up to roughly 7–10 minutes for a full year. */
export function buildSlides(y: Year, next: Year | undefined, records: Rec[], copy: Copy, numbers: number): Slide[] {
  const of = (t: Rec["type"]) => ofYear(records, y.year, t);
  const out: Slide[] = [{ id: "open", kind: "open", chapter: "Opening", title: copy.name, seconds: 20 }];
  if (numbers) out.push({ id: "numbers", kind: "numbers", chapter: "Opening", title: `${y.year} at a glance`, seconds: 30 });
  const add: Record<SectionKey, () => void> = {
    kpis: () => {
      out.push({ id: "kpis", kind: "kpis", chapter: copy.kpisTitle, title: copy.kpisTitle, seconds: 35 });
      of("kpi").forEach((k) => out.push({ id: k.id, kind: "kpi", chapter: copy.kpisTitle, title: k.title, seconds: 30, rec: k.id }));
    },
    areas: () => {
      if (!of("area").length) return;
      out.push({ id: "areas", kind: "areas", chapter: copy.areasTitle, title: copy.areasTitle, seconds: 15 });
      of("area").forEach((a) => out.push({ id: a.id, kind: "area", chapter: copy.areasTitle, title: a.title, seconds: 35, rec: a.id }));
    },
    behind: () => { if (records.some((r) => r.type === "skill" || r.type === "equipment")) out.push({ id: "behind", kind: "behind", chapter: copy.behindTitle, title: copy.behindTitle, seconds: 30 }); },
    objectives: () => { if (of("objective").length) out.push({ id: "objectives", kind: "goals", type: "objective", chapter: copy.objectivesTitle, title: copy.objectivesTitle, seconds: 40 }); },
    roadmap: () => { if (of("initiative").length) out.push({ id: "roadmap", kind: "roadmap", chapter: copy.roadmapTitle, title: copy.roadmapTitle, seconds: 45 }); },
    development: () => { if (of("development").length) out.push({ id: "development", kind: "goals", type: "development", chapter: copy.developmentTitle, title: copy.developmentTitle, seconds: 30 }); },
    journal: () => { if (of("journal").length) out.push({ id: "journal", kind: "journal", chapter: copy.journalTitle, title: copy.journalTitle, seconds: 30 }); },
    summary: () => {},
  };
  y.data.sections.filter((s) => s.on).forEach((s) => add[s.key]());
  if (of("pillar").length) out.push({ id: "beyond", kind: "beyond", chapter: copy.beyondTitle, title: copy.beyondTitle, seconds: 40 });
  if (next || y.data.commitments.length) out.push({ id: "next", kind: "next", chapter: "What comes next", title: next ? String(next.year) : copy.commitmentsTitle, seconds: 25 });
  out.push({ id: "close", kind: "close", chapter: "Closing", title: "Closing", seconds: 15 });
  return out;
}
