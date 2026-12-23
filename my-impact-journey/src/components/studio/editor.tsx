"use client";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { saveRecord, trashRecord, type Result } from "@/app/actions";
import { Message } from "@/components/ui/form";
import { TYPES, applies, type Column, type Data, type Field, type Lists, type Rec, type RecordType } from "@/lib/types";
import { ActionButton } from "./bits";
import { Files } from "./files";

type Options = Record<string, { id: string; title: string; year: number | null }[]>;
export function Editor({ rec, years, lists, options, local, viewHref }: { rec: Rec; years: number[]; lists: Lists; options: Options; local: boolean; viewHref: string }) {
  const def = TYPES[rec.type];
  const [title, setTitle] = useState(rec.title);
  const [year, setYear] = useState(rec.year);
  const [visible, setVisible] = useState(rec.visible);
  const [data, setData] = useState<Data>(rec.data);
  const [links, setLinks] = useState(rec.links);
  const [result, setResult] = useState<Result>({});
  const [dirty, setDirty] = useState(false);
  const [busy, go] = useTransition();
  const touch = <T,>(set: (v: T) => void) => (v: T) => { set(v); setDirty(true); setResult({}); };
  const put = (k: string, v: unknown) => touch(setData)({ ...data, [k]: v });
  const saving = useRef(() => {});
  saving.current = () => { if (!busy) go(async () => { try { const r = await saveRecord({ id: rec.id, title, year, visible, data, links }); setResult(r); if (!r.error) setDirty(false); } catch { setResult({ error: "Not saved: the server could not be reached. Your text is still here; try again." }); } }); };
  useEffect(() => {
    const leave = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    const key = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key === "s") { e.preventDefault(); saving.current(); } };
    const link = (e: MouseEvent) => { const a = (e.target as HTMLElement).closest("a"); if (dirty && a && !a.target && !window.confirm("Leave without saving your changes?")) { e.preventDefault(); e.stopPropagation(); } };
    window.addEventListener("beforeunload", leave); window.addEventListener("keydown", key); document.addEventListener("click", link, true);
    return () => { window.removeEventListener("beforeunload", leave); window.removeEventListener("keydown", key); document.removeEventListener("click", link, true); };
  }, [dirty]);
  const groups = [...new Set(def.fields.map((f) => f.group))];
  return (
    <>
      <form onSubmit={(e) => { e.preventDefault(); saving.current(); }} className="space-y-12">
        <div className="grid gap-5 sm:grid-cols-[1fr_9rem]">
          <label><span className="label">{def.titleLabel}</span><input className="input !text-xl font-semibold" dir="auto" value={title} maxLength={200} onChange={(e) => touch(setTitle)(e.target.value)} onFocus={(e) => /^New /.test(title) && e.target.select()} required /></label>
          {def.yearly && <label><span className="label">Year</span><select className="input !text-xl" value={year ?? ""} onChange={(e) => touch(setYear)(Number(e.target.value))}>{years.map((y) => <option key={y}>{y}</option>)}</select></label>}
          <label className="flex cursor-pointer items-center gap-3 sm:col-span-2"><input type="checkbox" className="size-5 accent-navy" checked={visible} onChange={(e) => touch(setVisible)(e.target.checked)} /><span><b>Visible to managers</b> <span className="text-slate">and in presentation mode</span></span></label>
        </div>
        {groups.map((g) => { const fs = def.fields.filter((f) => f.group === g && applies(f.when, data)); return fs.length ? <fieldset key={g}><legend className="mb-5 w-full border-b-2 border-navy pb-2 font-display text-xl font-bold">{g}</legend><div className="grid gap-6 sm:grid-cols-2">{fs.map((f) => <FieldInput key={f.key} f={f} v={data[f.key]} set={(v) => put(f.key, v)} lists={lists} />)}</div></fieldset> : null; })}
        {def.linkTo.some((l) => options[l.type]?.length) && <fieldset><legend className="mb-5 w-full border-b-2 border-navy pb-2 font-display text-xl font-bold">Connections</legend><div className="grid gap-8 sm:grid-cols-2">{def.linkTo.filter((l) => options[l.type]?.length).map((l) => <div key={l.type}><p className="label">{l.label}</p><ul className="max-h-64 overflow-y-auto border border-line p-2">{options[l.type].map((o) => <li key={o.id}><label className="flex cursor-pointer items-start gap-3 px-2 py-1.5 hover:bg-mist"><input type="checkbox" className="mt-1.5 size-4 accent-navy" checked={links.includes(o.id)} onChange={(e) => touch(setLinks)(e.target.checked ? [...links, o.id] : links.filter((x) => x !== o.id))} /><span dir="auto">{o.title}{o.year && <span className="text-slate"> {o.year}</span>}</span></label></li>)}</ul></div>)}</div></fieldset>}
        <div className="sticky bottom-0 z-20 -mx-2 border-t border-line bg-white px-2 py-4"><div className="mb-3 empty:hidden"><Message r={result} /></div><div className="flex flex-wrap items-center gap-4"><button className="btn-main" disabled={busy}>{busy ? "Saving…" : "Save"}</button><Link href={viewHref} className="link">View page</Link><span className="text-[0.95rem] text-slate">{dirty ? "Unsaved changes" : ""}</span></div></div>
      </form>
      {!!def.slots.length && <Files rec={rec} data={data} local={local} />}
      <div className="mt-16 border-t border-line pt-6"><ActionButton run={async () => { setDirty(false); await trashRecord(rec.id); }} confirm={`Move “${rec.title}” to the trash? You can restore it from Backup and export.`} className="btn-sm inline-flex cursor-pointer items-center gap-2 font-semibold text-bad hover:underline"><Trash2 size={17} />Move to trash</ActionButton></div>
    </>
  );
}

const wide = (f: Field) => ["long", "list", "rows", "url"].includes(f.kind);
function FieldInput({ f, v, set, lists }: { f: Field; v: unknown; set: (v: unknown) => void; lists: Lists }) {
  const id = `f-${f.key}`;
  const s = v === undefined || v === null ? "" : String(v);
  const options = f.options ?? (f.optionList ? lists[f.optionList] : []);
  return (
    <div className={wide(f) ? "sm:col-span-2" : ""}>
      <label className="label" htmlFor={id}>{f.label}</label>
      {f.kind === "long" && <textarea id={id} className="input" dir="auto" rows={3} style={{ fieldSizing: "content", minHeight: "6rem" } as React.CSSProperties} value={s} onChange={(e) => set(e.target.value)} />}
      {f.kind === "text" && <input id={id} className="input" dir="auto" value={s} onChange={(e) => set(e.target.value)} />}
      {f.kind === "url" && <input id={id} className="input" type="url" placeholder="https://" pattern="https?://.+" value={s} onChange={(e) => set(e.target.value)} />}
      {f.kind === "date" && <input id={id} className="input" type="date" value={s} onChange={(e) => set(e.target.value)} />}
      {(f.kind === "number" || f.kind === "percent") && <input id={id} className="input" type="number" step="any" min={0} max={f.max} value={s} onChange={(e) => set(e.target.value === "" ? null : Number(e.target.value))} />}
      {f.kind === "select" && <select id={id} className="input" value={s} onChange={(e) => set(e.target.value)}><option value="">Not set</option>{s && !options.includes(s) && <option>{s}</option>}{options.map((o) => <option key={o}>{o}</option>)}</select>}
      {f.kind === "list" && <ListInput id={id} v={Array.isArray(v) ? (v as string[]) : []} set={set} label={f.label} />}
      {f.kind === "rows" && <RowsInput id={id} v={Array.isArray(v) ? (v as Data[]) : []} set={set} columns={f.columns!} label={f.label} />}
      {f.help && <p className="mt-1.5 text-sm text-slate">{f.help}</p>}
    </div>
  );
}
function ListInput({ id, v, set, label }: { id: string; v: string[]; set: (v: string[]) => void; label: string }) {
  return <><textarea id={id} className="input" dir="auto" rows={3} style={{ fieldSizing: "content", minHeight: "5rem" } as React.CSSProperties} value={v.join("\n")} onChange={(e) => set(e.target.value.split("\n"))} aria-describedby={`${id}-h`} aria-label={label} /><p id={`${id}-h`} className="mt-1 text-sm text-slate">One item per line</p></>;
}
export function RowsInput({ id, v, set, columns, label }: { id?: string; v: Data[]; set: (v: Data[]) => void; columns: Column[]; label: string }) {
  const edit = (i: number, k: string, x: unknown) => set(v.map((r, n) => (n === i ? { ...r, [k]: x } : r)));
  const move = (i: number, d: number) => { const n = [...v]; [n[i], n[i + d]] = [n[i + d], n[i]]; set(n); };
  return (
    <div id={id} role="group" aria-label={label}>
      {v.map((r, i) => (
        <div key={i} className="mb-2 flex flex-wrap items-end gap-2 bg-mist p-3">
          {columns.map((c) => { const x = r[c.key]; const name = `${c.label}, row ${i + 1}`; return (
            <label key={c.key} className={c.kind === "check" ? "flex h-11 items-center gap-2 px-1" : c.kind === "number" || c.kind === "percent" ? "w-24" : c.kind === "select" ? "w-28" : "min-w-44 flex-1"}>
              {c.kind === "check" ? <><input type="checkbox" aria-label={name} className="size-5 accent-navy" checked={x === true} onChange={(e) => edit(i, c.key, e.target.checked)} /><span className="text-sm font-semibold">{c.label}</span></> : <><span className="mb-1 block text-sm font-semibold">{c.label}</span>
                {c.kind === "select" ? <select aria-label={name} className="input" value={String(x ?? "")} onChange={(e) => edit(i, c.key, e.target.value)}><option value="" />{c.options!.map((o) => <option key={o}>{o}</option>)}</select>
                  : c.kind === "long" ? <textarea aria-label={name} className="input" dir="auto" rows={1} style={{ fieldSizing: "content" } as React.CSSProperties} value={String(x ?? "")} onChange={(e) => edit(i, c.key, e.target.value)} />
                  : <input aria-label={name} className="input" dir="auto" type={c.kind ? "number" : "text"} step="any" min={0} value={String(x ?? "")} onChange={(e) => edit(i, c.key, c.kind ? (e.target.value === "" ? null : Number(e.target.value)) : e.target.value)} />}</>}
            </label>); })}
          <span className="flex"><button type="button" className="icon-btn" disabled={!i} onClick={() => move(i, -1)} aria-label={`Move row ${i + 1} up`}><ArrowUp size={17} /></button><button type="button" className="icon-btn" disabled={i === v.length - 1} onClick={() => move(i, 1)} aria-label={`Move row ${i + 1} down`}><ArrowDown size={17} /></button><button type="button" className="icon-btn text-bad" onClick={() => set(v.filter((_, n) => n !== i))} aria-label={`Remove row ${i + 1}`}><Trash2 size={17} /></button></span>
        </div>
      ))}
      <button type="button" className="btn-line btn-sm" onClick={() => set([...v, {}])}><Plus size={16} />Add row</button>
    </div>
  );
}
export type { RecordType };
