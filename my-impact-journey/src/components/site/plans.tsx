"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { Diamond, ProgressLine } from "@/components/ui/motion";
import { Gallery } from "@/components/ui/viewer";
import { DONE_STATUS, QUARTERS, QUARTER_MONTHS, fmtDate, list, num, str, type Rec } from "@/lib/types";

const Text = ({ label, children }: { label: string; children: string }) => (children ? <div><dt className="text-sm font-semibold text-slate">{label}</dt><dd className="mt-1 whitespace-pre-line" dir="auto">{children}</dd></div> : null);
const Bullets = ({ label, items }: { label: string; items: string[] }) => (items.length ? <div><dt className="text-sm font-semibold text-slate">{label}</dt><dd><ul className="mt-1 list-disc space-y-1 pl-5" dir="auto">{items.map((x, i) => <li key={i}>{x}</li>)}</ul></dd></div> : null);
const Edit = ({ r, edit }: { r: Rec; edit: boolean }) => (edit ? <Link className="link no-print text-sm" href={`/studio/${r.type}/${r.id}`}>Edit{!r.visible && " (hidden from managers)"}</Link> : null);

/** Personal objectives and development goals share one tracker: position on the line is progress. */
export function GoalTracker({ items, edit }: { items: Rec[]; edit: boolean }) {
  const [open, setOpen] = useState("");
  return (
    <ul>
      {items.map((o) => {
        const p = num(o.data, "progress") ?? 0, on = open === o.id;
        const status = str(o.data, "status"), kind = str(o.data, "kind");
        return (
          <li key={o.id} className="border-t border-line last:border-b">
            <button onClick={() => setOpen(on ? "" : o.id)} aria-expanded={on} className="grid w-full cursor-pointer items-center gap-x-8 gap-y-3 py-6 text-left md:grid-cols-[1.4fr_1fr_4rem_auto]">
              <span><span className="block font-display text-xl font-bold" dir="auto">{o.title}</span><span className="text-[0.95rem] text-slate">{[kind, status, str(o.data, "due") && `by ${fmtDate(str(o.data, "due"))}`].filter(Boolean).join(" · ")}</span></span>
              <ProgressLine value={p} label={`${o.title} progress`} />
              <span className="font-display text-xl font-bold tabular-nums">{p}%</span>
              <ChevronDown className={`hidden transition-transform md:block ${on ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence initial={false}>{on && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35 }} className="overflow-hidden">
              <dl className="grid gap-6 pb-8 md:grid-cols-2"><Text label="Purpose">{str(o.data, "purpose")}</Text><Text label="Expected contribution">{str(o.data, "contribution")}</Text><Text label="Target">{str(o.data, "goal")}</Text><Text label="Provider">{str(o.data, "provider")}</Text><Bullets label="Proposed deliverables" items={list(o.data, "deliverables")} /><Text label="Success measurement">{str(o.data, "measure")}</Text></dl>
              {!!o.files.length && <Gallery files={o.files} className="pb-8" />}<div className="pb-6"><Edit r={o} edit={edit} /></div>
            </motion.div>}</AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}

export function Roadmap({ year, items, empty, edit }: { year: number; items: Rec[]; empty: string; edit: boolean }) {
  const themes = [...new Set(items.map((i) => str(i.data, "theme")).filter(Boolean))];
  const [theme, setTheme] = useState("");
  const shown = items.filter((i) => !theme || str(i.data, "theme") === theme);
  const loose = shown.filter((i) => !QUARTERS.includes(str(i.data, "quarter")));
  return (
    <div>
      {themes.length > 1 && <div className="mb-10 flex flex-wrap gap-2">{["", ...themes].map((t) => <button key={t} aria-pressed={t === theme} onClick={() => setTheme(t)} className={`${t === theme ? "btn-main" : "btn-line"} btn-sm`}>{t || "All themes"}</button>)}</div>}
      <p className="mb-8 flex flex-wrap gap-x-8 gap-y-2 text-[0.95rem]"><span className="flex items-center gap-2"><Diamond filled={false} className="text-slate" />Planned or under way</span><span className="flex items-center gap-2"><Diamond />Completed or live</span></p>
      <ol className="grid gap-10 lg:grid-cols-4 lg:gap-0">
        {QUARTERS.map((q) => {
          const list = shown.filter((i) => str(i.data, "quarter") === q);
          return (
            <li key={q} className="relative lg:border-t lg:border-navy lg:pr-8">
              <span className="absolute -top-[9px] left-0 hidden size-4 rotate-45 bg-navy lg:block" />
              <h3 className="flex items-baseline gap-3 lg:block lg:pt-8"><span className="t-num text-5xl">{q}</span><span className="font-sans text-base font-medium tracking-normal text-slate lg:mt-2 lg:block">{QUARTER_MONTHS[q]} {year}</span></h3>
              <div className="mt-6 space-y-3">{list.map((i) => <Card key={i.id} r={i} edit={edit} />)}{!list.length && <p className="text-[0.95rem] text-slate">{empty}</p>}</div>
            </li>
          );
        })}
      </ol>
      {!!loose.length && <div className="mt-14"><h3 className="mb-4 text-2xl">Quarter to be decided</h3><div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">{loose.map((i) => <Card key={i.id} r={i} edit={edit} />)}</div></div>}
    </div>
  );
}
function Card({ r, edit }: { r: Rec; edit: boolean }) {
  const status = str(r.data, "status") || "Planned", done = DONE_STATUS.includes(status), p = num(r.data, "progress");
  return (
    <details className={`group p-4 ${done ? "bg-navy text-white" : "border border-line bg-white"}`}>
      <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2 text-sm font-semibold"><Diamond size={12} filled={done} />{status}</span>
        <span className="mt-2 block font-display text-lg leading-snug font-bold" dir="auto">{r.title}</span>
        {str(r.data, "theme") && <span className={`mt-1 block text-sm ${done ? "text-white/75" : "text-slate"}`}>{str(r.data, "theme")}</span>}
        {p !== null && <span className="mt-3 flex items-center gap-3 text-sm font-semibold"><span className="flex-1"><ProgressLine dark={done} value={p} label={`${r.title} progress`} /></span>{p}%</span>}
      </summary>
      <dl className="mt-4 space-y-4 text-[0.95rem] [&_dt]:text-inherit"><Text label="Target completion">{fmtDate(str(r.data, "due"))}</Text><Bullets label="Proposed deliverables" items={list(r.data, "deliverables")} /><Text label="Expected business value">{str(r.data, "value")}</Text><Text label="Required support">{str(r.data, "support")}</Text></dl>
      <div className="mt-3 [&_a]:text-inherit"><Edit r={r} edit={edit} /></div>
    </details>
  );
}
