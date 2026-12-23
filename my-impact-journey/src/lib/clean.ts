import { z } from "zod";
import { COUNT_SOURCES, SECTIONS, TYPES, safeUrl, type Column, type Data, type Field, type RecordType, type SectionKey, type YearData } from "./types";

/** Turns untrusted form or backup input into valid record data. Unknown keys are dropped, never stored. */
const text = (v: unknown, max: number) => (typeof v === "string" || typeof v === "number" ? String(v).replace(/\r\n/g, "\n").trim().slice(0, max) : "");
function number(v: unknown, max = 1e12): number | null {
  if (v === "" || v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(Math.max(n, 0), max) : null;
}
function cell(c: Column, v: unknown) {
  if (c.key === "url") return safeUrl(text(v, 2000));
  if (c.kind === "check") return v === true;
  if (c.kind === "number") return number(v);
  if (c.kind === "percent") return number(v, 1000);
  if (c.kind === "select") return c.options?.includes(String(v)) ? String(v) : "";
  return text(v, c.kind === "long" ? 4000 : 400);
}
function value(f: Field, v: unknown): unknown {
  switch (f.kind) {
    case "text": return text(v, 400);
    case "long": return text(v, 10000);
    case "number": return number(v);
    case "percent": return number(v, f.max ?? 100);
    case "date": return /^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? String(v) : "";
    case "url": return safeUrl(text(v, 2000));
    case "select": return f.options ? (f.options.includes(String(v)) ? String(v) : "") : text(v, 120);
    case "list": return (Array.isArray(v) ? v : []).map((x) => text(x, 1000)).filter(Boolean).slice(0, 60);
    case "rows":
      return (Array.isArray(v) ? v : [])
        .filter((r): r is Data => !!r && typeof r === "object")
        .map((r) => Object.fromEntries(f.columns!.map((c) => [c.key, cell(c, r[c.key])])))
        .filter((r) => Object.values(r).some((x) => x !== "" && x !== null && x !== false))
        .slice(0, 60);
  }
}
export function cleanData(type: RecordType, input: Data): Data {
  const out: Data = {};
  for (const f of TYPES[type].fields) {
    const v = value(f, input[f.key]);
    if (v !== "" && v !== null && !(Array.isArray(v) && !v.length)) out[f.key] = v;
  }
  return out;
}
export const cleanTitle = (t: unknown) => text(t, 200);

const sectionKeys = SECTIONS.map((s) => s.key) as [SectionKey, ...SectionKey[]];
const short = (n: number) => z.string().trim().max(n).default("");
export const yearSchema: z.ZodType<YearData> = z.object({
  title: short(120), homeLabel: short(120), subtitle: short(200), intro: short(2000), kpiNote: short(500), kpiEmpty: short(300),
  commitments: z.array(z.string().trim().min(1).max(300)).max(20).default([]),
  sections: z.array(z.object({ key: z.enum(sectionKeys), on: z.boolean() })).default([]).transform((s) => {
    const seen = new Set<string>();
    const uniq = s.filter((x) => !seen.has(x.key) && seen.add(x.key));
    return [...uniq, ...sectionKeys.filter((k) => !seen.has(k)).map((key) => ({ key, on: false }))];
  }),
  highlights: z.array(z.object({
    source: z.enum(Object.keys(COUNT_SOURCES) as [keyof typeof COUNT_SOURCES, ...(keyof typeof COUNT_SOURCES)[]]),
    value: z.coerce.number().min(0).max(1e9).default(0), suffix: short(8), label: short(120),
  })).max(8).default([]),
}) as never;
export const yearNumber = z.coerce.number().int().min(2000).max(2100);
