"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Counter, Diamond } from "@/components/ui/motion";

export type YearCard = { year: number; title: string; subtitle: string; highlights: { value: number; suffix: string; label: string }[]; note: string; empty: string; visible: boolean };

export function YearPicker({ years, explore, edit }: { years: YearCard[]; explore: string; edit: boolean }) {
  const [year, setYear] = useState(years[0]?.year);
  const y = years.find((x) => x.year === year) ?? years[0];
  if (!y) return null;
  const [lead, ...rest] = y.highlights;
  return (
    <div>
      <div className="relative -mx-5 overflow-x-auto px-5 pb-3 sm:mx-0 sm:px-0" role="tablist" aria-label="Year">
        <div className="relative flex min-w-max gap-10 sm:gap-16">
          <span className="absolute inset-x-0 bottom-[7px] h-px bg-line" />
          {years.map((x) => {
            const on = x.year === y.year;
            return (
              <button key={x.year} role="tab" id={`tab-${x.year}`} aria-selected={on} aria-controls="year-panel" onClick={() => setYear(x.year)} className="group cursor-pointer text-left">
                <span className={`t-num block transition-colors duration-300 ${on ? "text-navy" : "text-slate/45 group-hover:text-slate"}`} style={{ fontSize: "clamp(3.4rem, 9vw, 8rem)" }}>{x.year}</span>
                <span className={`mt-3 block font-semibold ${on ? "" : "text-slate"}`} dir="auto">{x.title}{edit && !x.visible && " (hidden from managers)"}</span>
                <span className="relative mt-5 block h-4">{on ? <motion.span layoutId="year-mark" className="absolute left-0"><Diamond size={16} /></motion.span> : <Diamond size={16} filled={false} className="text-slate/50" />}</span>
              </button>
            );
          })}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={y.year} id="year-panel" role="tabpanel" aria-labelledby={`tab-${y.year}`} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="pt-14">
          {lead ? (
            <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[auto_1fr]">
              <div>
                <Counter value={lead.value} suffix={lead.suffix} className="t-num block text-[clamp(6rem,17vw,14rem)]" />
                <p className="mt-6 max-w-[26ch] font-display text-xl font-bold" dir="auto">{lead.label}</p>
                {y.note && <p className="mt-2 max-w-[40ch] text-slate" dir="auto">{y.note}</p>}
              </div>
              <dl className="grid content-end sm:grid-cols-2 sm:gap-x-12">
                {rest.map((h, i) => <div key={i} className="flex items-baseline gap-5 border-t border-line py-5"><dd className="t-num min-w-[1.6ch] text-5xl"><Counter value={h.value} suffix={h.suffix} /></dd><dt className="order-last font-medium" dir="auto">{h.label}</dt></div>)}
              </dl>
            </div>
          ) : <p className="t-title max-w-[24ch] font-display font-bold" dir="auto">{y.empty || y.subtitle}</p>}
          <Link href={`/y/${y.year}`} className="btn-main mt-12">{explore} {y.year}<ArrowRight size={18} /></Link>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
