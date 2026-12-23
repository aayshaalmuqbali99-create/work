"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { Diamond } from "@/components/ui/motion";

/** A cycle that plays itself: the diamond moves from step to step and returns to the start. */
export function Process({ steps, dark = false }: { steps: { title: string; detail: string }[]; dark?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { amount: 0.4 });
  const still = useReducedMotion();
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(true);
  const run = play && seen && !still;
  useEffect(() => {
    if (!run) return;
    const t = setTimeout(() => setI((n) => (n + 1) % steps.length), 2600);
    return () => clearTimeout(t);
  }, [run, i, steps.length]);
  const pos = `${((i + 0.5) / steps.length) * 100}%`;
  return (
    <div ref={ref}>
      <div className="relative hidden md:block">
        <span className={`absolute inset-x-0 top-[13px] h-px ${dark ? "bg-white/30" : "bg-line"}`} />
        <motion.span className={`absolute top-3 left-0 h-[3px] ${dark ? "bg-white" : "bg-navy"}`} animate={{ width: pos }} transition={{ duration: 0.8 }} />
        <motion.span className="absolute top-0 z-10 -ml-[13px]" animate={{ left: pos }} transition={{ duration: 0.8 }}><Diamond size={27} /></motion.span>
        <ol className="grid" style={{ gridTemplateColumns: `repeat(${steps.length}, 1fr)` }}>{steps.map((s, n) => <li key={n}><button onClick={() => { setI(n); setPlay(false); }} aria-current={n === i ? "step" : undefined} className="block w-full cursor-pointer px-2 text-center"><span className={`mx-auto mt-[7px] block size-3 rotate-45 ${n <= i ? (dark ? "bg-white" : "bg-navy") : dark ? "border border-white/60 bg-navy" : "border border-slate bg-white"}`} /><span className={`mt-6 block text-[0.95rem] leading-snug transition-opacity ${n === i ? "font-bold" : dark ? "text-white/70" : "text-slate"}`} dir="auto">{s.title}</span></button></li>)}</ol>
      </div>
      <ol className="border-l-2 border-navy md:hidden">{steps.map((s, n) => <li key={n} className="relative py-3 pl-7"><span className="absolute top-5 -left-[9px]"><Diamond size={16} filled={n <= i} /></span><span className="font-semibold" dir="auto">{n + 1}. {s.title}</span>{s.detail && <span className="block text-slate" dir="auto">{s.detail}</span>}</li>)}</ol>
      <div className={`mt-12 hidden min-h-40 items-start gap-8 p-8 md:flex ${dark ? "bg-navy-2" : "bg-mist"}`}>
        <AnimatePresence mode="wait"><motion.div key={i} className="flex flex-1 items-start gap-8" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.28 }}><span className="t-num text-8xl">{i + 1}</span><span><span className="block font-display text-2xl font-bold" dir="auto">{steps[i]?.title}</span>{steps[i]?.detail && <span className="mt-2 block max-w-[60ch] whitespace-pre-line" dir="auto">{steps[i].detail}</span>}</span></motion.div></AnimatePresence>
        <button onClick={() => setPlay(!play)} className={`icon-btn motion-reduce:hidden ${dark ? "text-white hover:bg-white/15" : "hover:bg-line"}`} aria-label={play ? "Pause animation" : "Play animation"}>{play ? <Pause size={20} /> : <Play size={20} />}</button>
      </div>
    </div>
  );
}
