"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Counter } from "@/components/ui/motion";

export type KpiRow = { id: string; title: string; weight: number | null; achievement: number | null; source: string; indicators: string[]; hidden: boolean };

export function KpiBoard({ year, kpis }: { year: number; kpis: KpiRow[] }) {
  const [open, setOpen] = useState(kpis[0]?.id ?? "");
  return (
    <div>
      <div className="mb-3 flex gap-0.5" role="group" aria-label="KPI weights">
        {kpis.map((k) => k.weight ? (
          <button key={k.id} onClick={() => setOpen(k.id)} aria-label={`${k.title}, weight ${k.weight}%`} aria-pressed={open === k.id} style={{ flexGrow: k.weight }} className={`h-20 min-w-12 basis-0 cursor-pointer px-3 text-left font-display text-xl font-bold transition-colors duration-300 sm:h-28 sm:text-3xl ${open === k.id ? "bg-navy text-white" : "bg-mist hover:bg-line"}`}>{k.weight}%</button>
        ) : null)}
      </div>
      <p className="mb-10 text-sm text-slate">Weight of each objective. Select one to see its indicators.</p>
      <ol>
        {kpis.map((k, i) => {
          const on = open === k.id;
          return (
            <li key={k.id} className="border-t border-line last:border-b">
              <h3><button onClick={() => setOpen(on ? "" : k.id)} aria-expanded={on} className="grid w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-x-5 gap-y-1 py-7 text-left sm:grid-cols-[5.5rem_1fr_auto_auto]">
                <span className="col-span-2 text-base font-semibold text-slate sm:col-span-1">KPI {String(i + 1).padStart(2, "0")}</span>
                <span className="text-xl sm:text-[1.7rem]" dir="auto">{k.title}{k.hidden && <span className="no-print ml-3 bg-mist px-2 py-0.5 align-middle text-xs font-semibold text-slate">Hidden from managers</span>}</span>
                <span className="t-num hidden text-4xl sm:block">{k.achievement !== null && <Counter value={k.achievement} suffix="%" />}</span>
                <ChevronDown className={`transition-transform duration-300 ${on ? "rotate-180" : ""}`} />
              </button></h3>
              <AnimatePresence initial={false}>{on && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45 }} className="overflow-hidden">
                  <div className="grid gap-8 pb-10 sm:pl-[6.75rem] lg:grid-cols-[1fr_20rem]">
                    {k.indicators.length ? <ul className="space-y-3">{k.indicators.map((t, n) => <motion.li key={n} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + n * 0.07 }} className="flex gap-3" dir="auto"><span className="mt-[0.6em] size-2 shrink-0 rotate-45 bg-orange" />{t}</motion.li>)}</ul> : <p className="text-slate">No indicators recorded.</p>}
                    <div className="space-y-4">
                      {k.achievement !== null && <p><b className="font-display text-2xl">{k.achievement}% achievement</b>{k.source && <span className="block text-[0.95rem] text-slate" dir="auto">{k.source}</span>}</p>}
                      <Link href={`/y/${year}/kpi/${k.id}`} className="btn-main">Open KPI<ArrowRight size={18} /></Link>
                    </div>
                  </div>
                </motion.div>
              )}</AnimatePresence>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
