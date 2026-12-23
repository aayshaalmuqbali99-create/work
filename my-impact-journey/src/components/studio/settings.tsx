"use client";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { deleteYear, saveCopy, saveLists, saveYear, type Result } from "@/app/actions";
import { Message } from "@/components/ui/form";
import { COPY, COPY_MAX, type Copy } from "@/lib/copy";
import { COUNT_SOURCES, SECTIONS, type CountSource, type Data, type Highlight, type Lists, type Year } from "@/lib/types";
import { ActionButton, } from "./bits";
import { RowsInput } from "./editor";

function useSave() {
  const [r, set] = useState<Result>({});
  const [busy, go] = useTransition();
  return { busy, save: (run: () => Promise<Result>) => go(async () => { try { set(await run()); } catch { set({ error: "Not saved: the server could not be reached. Try again." }); } }), clear: () => set({}), bar: <div className="sticky bottom-0 border-t border-line bg-white py-4"><div className="mb-3 empty:hidden"><Message r={r} /></div><button className="btn-main" disabled={busy}>{busy ? "Saving…" : "Save"}</button></div> };
}
const Text = ({ label, v, set, long, hint }: { label: string; v: string; set: (s: string) => void; long?: boolean; hint?: string }) => <label className={long ? "sm:col-span-2" : ""}><span className="label">{label}</span>{long ? <textarea className="input" dir="auto" rows={3} value={v} onChange={(e) => set(e.target.value)} /> : <input className="input" dir="auto" value={v} onChange={(e) => set(e.target.value)} />}{hint && <span className="mt-1 block text-sm text-slate">{hint}</span>}</label>;

export function YearForm({ y }: { y: Year }) {
  const s = useSave();
  const [visible, setVisible] = useState(y.visible);
  const [d, setD] = useState(y.data);
  const put = (p: Partial<typeof d>) => { setD({ ...d, ...p }); s.clear(); };
  const move = (i: number, n: number) => { const x = [...d.sections]; [x[i], x[i + n]] = [x[i + n], x[i]]; put({ sections: x }); };
  const label = (k: string) => SECTIONS.find((x) => x.key === k)!.label;
  const sources = Object.values(COUNT_SOURCES), keyOf = (l: unknown) => (Object.entries(COUNT_SOURCES).find(([, v]) => v === l)?.[0] ?? "manual") as CountSource;
  return (
    <form className="space-y-10" onSubmit={(e) => { e.preventDefault(); s.save(() => saveYear(y.year, visible, d)); }}>
      <label className="flex cursor-pointer items-center gap-3"><input type="checkbox" className="size-5 accent-navy" checked={visible} onChange={(e) => { setVisible(e.target.checked); s.clear(); }} /><b>Managers can see {y.year}</b></label>
      <div className="grid gap-5 sm:grid-cols-2"><Text label="Title" v={d.title} set={(title) => put({ title })} /><Text label="Homepage label" v={d.homeLabel ?? ""} set={(homeLabel) => put({ homeLabel })} hint="Shown under the year on the homepage. Uses the title when empty." /><Text label="Subtitle" v={d.subtitle} set={(subtitle) => put({ subtitle })} /><Text long label="Introduction" v={d.intro} set={(intro) => put({ intro })} /><Text long label="Note beside KPI results" v={d.kpiNote} set={(kpiNote) => put({ kpiNote })} hint="Shown wherever the overall achievement appears, for example that it awaits final approval." /><Text long label="Message while there are no KPIs" v={d.kpiEmpty} set={(kpiEmpty) => put({ kpiEmpty })} /><Text long label="Future commitments (one per line)" v={d.commitments.join("\n")} set={(v) => put({ commitments: v.split("\n") })} hint="Shown in the executive summary and presentation." /></div>
      <fieldset><legend className="mb-1 font-display text-xl font-bold">Sections</legend><p className="mb-4 text-slate">Order and show or hide each chapter of {y.year}.</p><ul>{d.sections.map((x, i) => <li key={x.key} className="flex items-center gap-3 border-t border-line py-1.5 last:border-b"><label className="flex flex-1 cursor-pointer items-center gap-3 py-1"><input type="checkbox" className="size-5 accent-navy" checked={x.on} onChange={(e) => put({ sections: d.sections.map((z, n) => (n === i ? { ...z, on: e.target.checked } : z)) })} /><span className={x.on ? "font-semibold" : "text-slate"}>{label(x.key)}</span></label><button type="button" className="icon-btn" disabled={!i} onClick={() => move(i, -1)} aria-label={`Move ${label(x.key)} up`}><ArrowUp size={17} /></button><button type="button" className="icon-btn" disabled={i === d.sections.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${label(x.key)} down`}><ArrowDown size={17} /></button></li>)}</ul></fieldset>
      <fieldset><legend className="mb-1 font-display text-xl font-bold">Homepage highlights</legend><p className="mb-4 text-slate">Up to eight. Counts update by themselves; a typed value stays as you enter it.</p>
        <RowsInput label="Highlights" columns={[{ key: "source", label: "Source", kind: "select", options: sources }, { key: "value", label: "Value", kind: "number" }, { key: "suffix", label: "Suffix" }, { key: "label", label: "Label" }]} v={d.highlights.map((h) => ({ ...h, source: COUNT_SOURCES[h.source] })) as Data[]} set={(v) => put({ highlights: v.map((r): Highlight => ({ source: keyOf(r.source), value: Number(r.value ?? 0), suffix: String(r.suffix ?? ""), label: String(r.label ?? "") })) })} /></fieldset>
      {s.bar}
      <ActionButton run={() => deleteYear(y.year)} confirm={`Remove ${y.year}? This is possible only when it has no content.`} className="btn-sm cursor-pointer font-semibold text-bad hover:underline">Remove {y.year}</ActionButton>
    </form>
  );
}
const human = (k: string) => k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()).replace(/ Sub$/, " subtitle").replace(/ Empty$/, " message").replace(/^Btn /, "Button: ").toLowerCase().replace(/^./, (c) => c.toUpperCase()).replace("kpis", "KPIs").replace("Kpis", "KPIs");
export function CopyForm({ copy }: { copy: Copy }) {
  const s = useSave();
  const [c, setC] = useState<Record<string, string>>(copy);
  return <form className="space-y-10" onSubmit={(e) => { e.preventDefault(); s.save(() => saveCopy(c)); }}>{Object.entries(COPY).map(([g, keys]) => <fieldset key={g}><legend className="mb-4 w-full border-b-2 border-navy pb-2 font-display text-xl font-bold">{g}</legend><div className="grid gap-5 sm:grid-cols-2">{Object.keys(keys).map((k) => <label key={k}><span className="label">{human(k)}</span><input className="input" dir="auto" name={k} maxLength={COPY_MAX} value={c[k]} onChange={(e) => { setC({ ...c, [k]: e.target.value }); s.clear(); }} /></label>)}</div></fieldset>)}{s.bar}</form>;
}
export function ListsForm({ lists }: { lists: Lists }) {
  const s = useSave();
  const [l, setL] = useState(lists);
  const box = (k: keyof Lists, label: string) => <label key={k}><span className="label">{label}</span><textarea className="input" dir="auto" rows={9} value={l[k].join("\n")} onChange={(e) => { setL({ ...l, [k]: e.target.value.split("\n") }); s.clear(); }} /></label>;
  return <form onSubmit={(e) => { e.preventDefault(); s.save(() => saveLists(l)); }}><div className="grid gap-5 pb-5 sm:grid-cols-3">{box("categories", "Project categories")}{box("departments", "Departments")}{box("themes", "Roadmap themes")}</div>{s.bar}</form>;
}
export function BrandItem({ slot, label, hint, accept, current, dark }: { slot: string; label: string; hint: string; accept: string; current?: string; dark?: boolean }) {
  const router = useRouter(), input = useRef<HTMLInputElement>(null);
  const [r, set] = useState<Result>({});
  const [busy, go] = useTransition();
  const run = (method: string, body?: File) => go(async () => { const x = await fetch(`/api/brand/${slot}`, { method, body }).catch(() => null); const j = await x?.json().catch(() => ({})); set(x?.ok ? { ok: "Updated" } : { error: j?.error ?? "The upload failed. Try again." }); router.refresh(); });
  return <div className="grid gap-5 border-t border-line py-8 sm:grid-cols-[14rem_1fr]"><div className={`grid h-32 place-items-center p-5 ${dark ? "bg-navy text-white" : "bg-mist"}`}>{slot === "font" ? <span className="font-display text-3xl font-extrabold">{current ? "Aa أب" : "Default"}</span> : current ? <img src={`/api/brand/${slot}?v=${current.slice(0, 8)}`} alt="" className="max-h-full max-w-full object-contain" /> : <span className={dark ? "" : "text-slate"}>{slot === "portrait" ? "None" : "Official Omantel logo"}</span>}</div><div><h2 className="text-xl font-bold tracking-normal">{label}</h2><p className="mt-1 mb-4 text-slate">{hint}</p><div className="flex flex-wrap gap-3"><button className="btn-line btn-sm" disabled={busy} onClick={() => input.current?.click()}>{busy ? "Please wait…" : current ? "Replace" : "Upload"}</button>{current && <button className="btn-sm cursor-pointer font-semibold text-bad hover:underline" disabled={busy} onClick={() => run("DELETE")}>Remove</button>}</div><div className="mt-3"><Message r={r} /></div><input ref={input} type="file" hidden accept={accept} aria-label={label} onChange={(e) => { const f = e.target.files?.[0]; if (f) run("PUT", f); e.target.value = ""; }} /></div></div>;
}
export function ImportForm() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState("merge");
  const [r, set] = useState<Result>({});
  const [busy, go] = useTransition();
  return (
    <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); if (!file || (mode === "replace" && !window.confirm("Replace ALL current content, including the trash and uploaded files, with this backup? Export a backup first if you are not sure."))) return; go(async () => { const x = await fetch(`/api/import?mode=${mode}`, { method: "PUT", body: file }).catch(() => null); const j = await x?.json().catch(() => ({})); set(x?.ok ? { ok: `Imported ${j.records} items and ${j.files} files.${j.skipped ? ` ${j.skipped} files were skipped because they were not in the backup or are marked “This computer only”.` : ""}` } : { error: j?.error ?? "The import failed. Nothing was changed." }); router.refresh(); }); }}>
      <label className="block"><span className="label">Backup (.zip) or content file (.json)</span><input className="input" type="file" accept=".zip,.json,application/json,application/zip" onChange={(e) => { setFile(e.target.files?.[0] ?? null); set({}); }} required /></label>
      <fieldset className="space-y-2"><legend className="label">What should happen to current content?</legend>{[["merge", "Keep it, and add or update items from the file"], ["replace", "Replace everything with the file"]].map(([k, l]) => <label key={k} className="flex cursor-pointer items-center gap-3"><input type="radio" name="mode" className="size-4 accent-navy" checked={mode === k} onChange={() => setMode(k)} />{l}</label>)}</fieldset>
      <Message r={r} /><button className="btn-main" disabled={busy || !file}>{busy ? "Importing…" : "Import"}</button>
    </form>
  );
}
