"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Diamond } from "@/components/ui/motion";
import { Gallery } from "@/components/ui/viewer";
import { MONTHS, num, rows, str, type Rec } from "@/lib/types";
import { digest } from "@/lib/stats";

export function Journal({ year, entries, empty, edit }: { year: number; entries: Rec[]; empty: string; edit: boolean }) {
  const of = (m: string) => entries.filter((e) => str(e.data, "month") === m);
  const filled = MONTHS.filter((m) => of(m).length);
  const [month, setMonth] = useState(filled.at(-1) ?? "January");
  const current = of(month);
  return (
    <div>
      <div className="-mx-5 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0">
        <div className="relative grid min-w-[52rem] grid-cols-12 items-start" role="tablist" aria-label="Month">
          <span className="absolute inset-x-0 top-[9px] h-px bg-line" />
          {MONTHS.map((m) => {
            const on = m === month;
            return <button key={m} role="tab" aria-selected={on} aria-label={`${m}${of(m).length ? "" : ", nothing recorded"}`} onClick={() => setMonth(m)} className="relative cursor-pointer text-left"><Diamond size={19} filled={!!of(m).length} className="relative text-slate/50" /><span className={`mt-3 block font-display text-xl ${on ? "font-extrabold" : "font-medium text-slate"}`}>{m.slice(0, 3)}</span>{on && <motion.span layoutId="month-mark" className="mt-2 block h-1 w-10 bg-navy" />}</button>;
          })}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={month} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="min-h-72 pt-12">
          {current.map((e) => (
            <article key={e.id} className="mb-14">
              <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2"><h3 className="t-title" dir="auto">{e.title}</h3>{edit && <Link className="link no-print text-sm" href={`/studio/journal/${e.id}`}>Edit</Link>}</div>
              <div className="mt-8 grid gap-x-14 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
                {digest([e], false).map((g) => <section key={g.heading}><h4 className="mb-3 text-lg font-bold">{g.heading}</h4><ul className="space-y-2">{g.items.map((x, i) => <li key={i} dir="auto">{x.text}</li>)}</ul></section>)}
                {!!rows(e.data, "kpis").length && <section><h4 className="mb-3 text-lg font-bold">KPI progress</h4><ul className="space-y-2">{rows(e.data, "kpis").map((k, i) => <li key={i} dir="auto">{str(k, "title")}{num(k, "progress") !== null && <b className="tabular-nums"> {num(k, "progress")}%</b>}{str(k, "note") && <span className="block text-slate">{str(k, "note")}</span>}</li>)}</ul></section>}
              </div>
              {!!e.files.length && <Gallery files={e.files} className="mt-10" />}
            </article>
          ))}
          {!current.length && <p className="t-lead">{empty}{edit && <> <Link className="link" href={`/studio/journal?year=${year}`}>Add {month}</Link></>}</p>}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-6"><span className="font-semibold">Summaries</span>{!!current.length && <Link className="link" href={`/y/${year}/report/${month.toLowerCase()}`}>{month}</Link>}{["Q1", "Q2", "Q3", "Q4"].map((q) => <Link key={q} className="link" href={`/y/${year}/report/${q.toLowerCase()}`}>{q}</Link>)}</div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
