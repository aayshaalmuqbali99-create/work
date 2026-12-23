"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, FolderOpen, List, Maximize, Minimize, Timer, X } from "lucide-react";
import { Gallery } from "@/components/ui/viewer";
import { related } from "@/lib/present";
import type { Copy } from "@/lib/copy";
import type { FileView, Highlight, Rec, Year } from "@/lib/types";
import type { Slide } from "@/lib/slides";
import { SlideBody, darkSlide } from "./slide";

export type DeckProps = { year: Year; next?: Year; records: Rec[]; copy: Copy; highlights: Highlight[]; result: number | null; slides: Slide[]; portrait?: string; logo: React.ReactNode; logoWhite: React.ReactNode };
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function Deck(p: DeckProps) {
  const { slides, year, records } = p;
  const router = useRouter();
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [panel, setPanel] = useState<"" | "evidence" | "chapters">("");
  const [full, setFull] = useState(false);
  const [timer, setTimer] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [idle, setIdle] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const byId = useMemo(() => new Map(records.map((r) => [r.id, r])), [records]);
  const s = slides[i], dark = darkSlide(s, byId);

  const go = useCallback((n: number) => setI((cur) => { const t = Math.min(slides.length - 1, Math.max(0, n)); setDir(t >= cur ? 1 : -1); return t; }), [slides.length]);
  const fullscreen = useCallback(() => { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen?.().catch(() => {}); }, []);
  const leave = useCallback(() => { if (document.fullscreenElement) void document.exitFullscreen(); router.push(`/y/${year.year}`); }, [router, year.year]);

  useEffect(() => { const n = Number(location.hash.slice(1)); if (n > 1) setI(Math.min(slides.length, n) - 1); }, [slides.length]);
  useEffect(() => { history.replaceState(history.state, "", `#${i + 1}`); }, [i]);
  useEffect(() => { const t = setInterval(() => setElapsed((e) => e + 1), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { const f = () => setFull(!!document.fullscreenElement); document.addEventListener("fullscreenchange", f); return () => document.removeEventListener("fullscreenchange", f); }, []);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const wake = () => { setIdle(false); clearTimeout(t); t = setTimeout(() => setIdle(true), 3500); };
    wake();
    window.addEventListener("pointermove", wake); window.addEventListener("keydown", wake);
    return () => { clearTimeout(t); window.removeEventListener("pointermove", wake); window.removeEventListener("keydown", wake); };
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]")) return;
      const onControl = (e.target as HTMLElement).closest?.("button,a,input");
      const k = e.key;
      if (k === "ArrowRight" || k === "PageDown" || (k === " " && !onControl)) { e.preventDefault(); go(i + 1); }
      else if (k === "ArrowLeft" || k === "PageUp") { e.preventDefault(); go(i - 1); }
      else if (k === "Home") go(0);
      else if (k === "End") go(slides.length - 1);
      else if (k === "f" || k === "F") fullscreen();
      else if (k === "e" || k === "E") setPanel((x) => (x === "evidence" ? "" : "evidence"));
      else if (k === "c" || k === "C") setPanel((x) => (x === "chapters" ? "" : "chapters"));
      else if (k === "t" || k === "T") setTimer((x) => !x);
      else if (k === "Escape") { if (panel) setPanel(""); else if (!document.fullscreenElement) leave(); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [go, i, slides.length, fullscreen, leave, panel]);

  const rec = s.rec ? byId.get(s.rec) : undefined;
  const evidence: { title: string; files: FileView[] }[] = useMemo(() => {
    const from = rec ? [rec, ...(["project", "recognition"] as const).flatMap((t) => related(rec, byId, t))]
      : s.kind === "kpis" ? records.filter((r) => r.type === "kpi" && r.year === year.year)
      : s.kind === "behind" ? records.filter((r) => r.type === "equipment" || r.type === "skill")
      : s.kind === "goals" ? records.filter((r) => r.type === s.type && r.year === year.year)
      : s.kind === "journal" ? records.filter((r) => r.type === "journal" && r.year === year.year) : [];
    return from.filter((r) => r.files.length).map((r) => ({ title: r.title, files: r.files }));
  }, [rec, s, records, byId, year.year]);
  const files = evidence.reduce((n, e) => n + e.files.length, 0);
  const chapters = slides.reduce<{ name: string; at: number; end: number }[]>((a, x, n) => { const last = a.at(-1); if (last?.name === x.chapter) last.end = n; else a.push({ name: x.chapter, at: n, end: n }); return a; }, []);
  const planned = slides.reduce((n, x) => n + x.seconds, 0);
  const tool = `grid size-10 place-items-center cursor-pointer transition-colors disabled:opacity-30 ${dark ? "hover:bg-white/15" : "hover:bg-navy/10"}`;

  return (
    <div className={`fixed inset-0 overflow-hidden transition-colors duration-700 ${dark ? "bg-navy text-white" : "bg-white text-navy"} ${idle && full ? "cursor-none" : ""}`}
      onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
      onTouchEnd={(e) => { const t = touch.current; if (!t || panel || document.querySelector("dialog[open]")) return; const dx = e.changedTouches[0].clientX - t.x, dy = e.changedTouches[0].clientY - t.y; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) go(i + (dx < 0 ? 1 : -1)); }}>
      <AnimatePresence initial={false} custom={dir} mode="popLayout">
        <motion.section key={s.id} aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}: ${s.title}`} custom={dir} className="absolute inset-0 overflow-x-hidden overflow-y-auto pb-20"
          variants={{ in: (d: number) => ({ opacity: 0, x: d * 90 }), on: { opacity: 1, x: 0 }, out: (d: number) => ({ opacity: 0, x: d * -90 }) }} initial="in" animate="on" exit="out" transition={{ duration: 0.65 }}>
          <SlideBody s={s} p={p} byId={byId} go={go} />
        </motion.section>
      </AnimatePresence>
      <p className="sr-only" aria-live="polite">{`Slide ${i + 1} of ${slides.length}: ${s.title}`}</p>

      <div className={`absolute inset-x-0 bottom-0 flex h-16 items-center gap-1 px-3 sm:gap-2 sm:px-8 ${dark ? "bg-navy" : "bg-white"} transition-colors duration-700`}>
        <button className={tool} onClick={() => go(i - 1)} disabled={!i} aria-label="Previous slide"><ChevronLeft /></button>
        <button className={tool} onClick={() => go(i + 1)} disabled={i === slides.length - 1} aria-label="Next slide"><ChevronRight /></button>
        <div className="relative mx-2 flex h-10 flex-1 items-center gap-1.5 sm:mx-5" role="progressbar" aria-label="Presentation progress" aria-valuemin={1} aria-valuemax={slides.length} aria-valuenow={i + 1}>
          <span className={`absolute inset-x-0 top-1/2 h-px ${dark ? "bg-white/30" : "bg-line"}`} />
          <motion.span className={`absolute left-0 h-[3px] ${dark ? "bg-white" : "bg-navy"}`} animate={{ width: `${(i / Math.max(1, slides.length - 1)) * 100}%` }} transition={{ duration: 0.65 }} />
          {chapters.map((c) => <button key={c.at} onClick={() => go(c.at)} title={c.name} aria-label={`Go to ${c.name}`} className="group absolute top-1/2 z-10 hidden size-6 -translate-1/2 cursor-pointer place-items-center sm:grid" style={{ left: `${(c.at / Math.max(1, slides.length - 1)) * 100}%` }}><span className={`size-2 rotate-45 border transition-transform group-hover:scale-150 ${dark ? "border-white" : "border-navy"} ${c.at <= i ? (dark ? "bg-white" : "bg-navy") : dark ? "bg-navy" : "bg-white"}`} /></button>)}
          <motion.span className="absolute z-20 -ml-2 size-4 rotate-45 bg-orange" animate={{ left: `${(i / Math.max(1, slides.length - 1)) * 100}%` }} transition={{ duration: 0.65 }} />
        </div>
        {timer && <span className="px-2 text-sm font-semibold tabular-nums"><span className="sr-only">Elapsed </span>{clock(elapsed)} <span className="opacity-70">/ {clock(planned)}</span></span>}
        <span className="hidden px-1 text-sm font-semibold tabular-nums sm:inline">{i + 1}/{slides.length}</span>
        <button className={`${tool} relative`} onClick={() => setPanel(panel === "evidence" ? "" : "evidence")} aria-label={`Evidence, ${files} files`} title="Evidence (E)"><FolderOpen size={20} />{!!files && <span className="absolute top-0.5 right-0.5 bg-orange px-1 text-[0.65rem] leading-4 font-bold text-navy">{files}</span>}</button>
        <button className={tool} onClick={() => setPanel(panel === "chapters" ? "" : "chapters")} aria-label="Chapters" title="Chapters (C)"><List size={20} /></button>
        <button className={`${tool} hidden sm:grid`} onClick={() => setTimer(!timer)} aria-pressed={timer} aria-label="Timer" title="Timer (T)"><Timer size={20} /></button>
        <button className={`${tool} hidden sm:grid`} onClick={fullscreen} aria-label={full ? "Exit full screen" : "Full screen"} title="Full screen (F)">{full ? <Minimize size={20} /> : <Maximize size={20} />}</button>
        <button className={tool} onClick={leave} aria-label="Leave presentation" title="Leave (Esc)"><X size={20} /></button>
      </div>

      <AnimatePresence>
        {panel && (
          <motion.aside key={panel} initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.4 }} aria-label={panel === "evidence" ? "Evidence" : "Chapters"} className="absolute inset-y-0 right-0 z-30 w-full max-w-xl overflow-y-auto bg-white p-6 text-navy shadow-2xl sm:p-10">
            <div className="mb-8 flex items-center justify-between gap-4"><h2 className="t-title">{panel === "evidence" ? "Evidence" : "Chapters"}</h2><button autoFocus className="icon-btn" onClick={() => setPanel("")} aria-label="Close panel"><X /></button></div>
            {panel === "evidence" ? (
              evidence.length ? evidence.map((e, n) => <section key={n} className="mb-10"><h3 className="mb-4 text-lg" dir="auto">{e.title}</h3><Gallery files={e.files} /></section>) : <p className="text-slate">No evidence has been approved for this slide.</p>
            ) : (
              <ol>{chapters.map((c) => <li key={c.at} className="border-t border-line py-4"><button className={`cursor-pointer text-left font-display text-xl font-bold hover:text-blue ${i >= c.at && i <= c.end ? "text-blue" : ""}`} onClick={() => { go(c.at); setPanel(""); }} dir="auto">{c.name}</button>
                {c.end > c.at && <ul className="mt-2 space-y-1">{slides.slice(c.at + (slides[c.at].title === c.name ? 1 : 0), c.end + 1).map((x, n) => <li key={x.id}><button className={`cursor-pointer text-left hover:text-blue ${x.id === s.id ? "font-bold text-blue" : "text-slate"}`} onClick={() => { go(c.at + n + (slides[c.at].title === c.name ? 1 : 0)); setPanel(""); }} dir="auto">{x.title}</button></li>)}</ul>}</li>)}
                <li className="mt-6 border-t border-line pt-5 text-[0.95rem] text-slate">Keys: arrows move, F full screen, E evidence, C chapters, T timer, Esc leave.</li></ol>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
