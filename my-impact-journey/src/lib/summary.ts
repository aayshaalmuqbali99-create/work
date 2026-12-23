import type { Copy } from "./copy";
import { related } from "./present";
import { ofYear, weightedAchievement } from "./stats";
import { DONE_STATUS, fmtDate, list, num, str, type Rec, type Year } from "./types";

/** One source for the summary page, the PDF and the presentation, so they can never disagree. */
export function buildSummary(y: Year, records: Rec[], copy: Copy) {
  const of = (t: Rec["type"]) => ofYear(records, y.year, t);
  const byId = new Map(records.map((r) => [r.id, r]));
  const kpis = of("kpi"), projects = of("project"), done = projects.filter((p) => DONE_STATUS.includes(str(p.data, "status")));
  const digital = projects.filter((p) => str(p.data, "format") === "Digital platform");
  const sections = [
    { title: "Key contributions", items: of("area").map((a) => a.title) },
    { title: "Completed projects", items: done.map((p) => p.title) },
    { title: "Additional responsibilities", items: [...new Set([...of("area").flatMap((a) => list(a.data, "responsibilities")), ...of("journal").flatMap((j) => list(j.data, "extra"))])] },
    { title: "Innovation", items: digital.map((p) => p.title + (str(p.data, "status") ? ` (${str(p.data, "status")})` : "")) },
    { title: "Professional development", items: of("development").filter((d) => str(d.data, "status") === "Achieved").map((d) => d.title) },
    { title: "Recognition", items: of("recognition").map((r) => [r.title, fmtDate(str(r.data, "date"))].filter(Boolean).join(", ")) },
    { title: "Documented business impact", items: [...kpis.flatMap((k) => list(k.data, "results")), ...projects.map((p) => str(p.data, "impact")).filter(Boolean)] },
    { title: copy.commitmentsTitle, items: y.data.commitments },
  ];
  return {
    year: y.year, title: y.data.title, note: y.data.kpiNote, kpiEmpty: y.data.kpiEmpty,
    result: weightedAchievement(kpis),
    kpis: kpis.map((k) => ({ id: k.id, title: k.title, weight: num(k.data, "weight"), achievement: num(k.data, "achievement") })),
    sections,
    pillars: of("pillar").map((p) => ({ id: p.id, title: p.title, statement: str(p.data, "statement"), evidence: (["kpi", "area", "project", "recognition"] as const).flatMap((t) => related(p, byId, t)) })),
    criteria: of("criterion").map((c) => ({ id: c.id, title: c.title, definition: str(c.data, "definition"), source: str(c.data, "source"), response: str(c.data, "response"), evidence: (["kpi", "area", "project", "recognition"] as const).flatMap((t) => related(c, byId, t)) })),
  };
}
export type Summary = ReturnType<typeof buildSummary>;
