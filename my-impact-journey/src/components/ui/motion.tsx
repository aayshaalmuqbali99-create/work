"use client";
import { useEffect, useRef, useState } from "react";
import { MotionConfig, animate, motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

export const Motion = ({ children }: { children: React.ReactNode }) => <MotionConfig reducedMotion="user" transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>{children}</MotionConfig>;

export function Reveal({ children, delay = 0, className, y = 28 }: { children: React.ReactNode; delay?: number; className?: string; y?: number }) {
  return <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ delay }}>{children}</motion.div>;
}

export function Counter({ value, suffix = "", className, seconds = 1.6 }: { value: number; suffix?: string; className?: string; seconds?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true });
  const still = useReducedMotion();
  const digits = Number.isInteger(value) ? 0 : 1;
  const [n, setN] = useState(value);
  useEffect(() => {
    if (!seen || still) return setN(value);
    const c = animate(0, value, { duration: seconds, ease: [0.16, 1, 0.3, 1], onUpdate: setN });
    return () => c.stop();
  }, [seen, still, value, seconds]);
  return (
    <span ref={ref} className={className}>
      <span aria-hidden>{n.toLocaleString("en", { minimumFractionDigits: digits, maximumFractionDigits: digits })}{suffix}</span>
      <span className="sr-only">{value}{suffix}</span>
    </span>
  );
}

/** The diamond from the Omantel logo: filled = done, outline = planned. */
export function Diamond({ size = 14, filled = true, className = "" }: { size?: number; filled?: boolean; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" className={`shrink-0 ${className}`} aria-hidden>
      <path d="M10 1 19 10 10 19 1 10Z" fill={filled ? "var(--color-orange)" : "#fff"} stroke={filled ? "var(--color-orange)" : "currentColor"} strokeWidth="2" />
    </svg>
  );
}

/** Chapter navigation on a line; the diamond travels with the reader. */
export function JourneyRail({ stops }: { stops: { id: string; label: string }[] }) {
  const { scrollYProgress } = useScroll();
  const top = useTransform(useSpring(scrollYProgress, { stiffness: 120, damping: 26 }), [0, 1], ["0%", "100%"]);
  const [active, setActive] = useState("");
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-45% 0px -50% 0px" });
    stops.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [stops]);
  return (
    <nav aria-label="Sections" className="no-print fixed top-1/2 left-5 z-30 hidden -translate-y-1/2 mix-blend-normal min-[1500px]:block">
      <div className="relative flex h-[46vh] flex-col justify-between py-1">
        <span className="absolute inset-y-0 left-[6px] w-px bg-line" />
        <motion.span style={{ top }} className="absolute left-0 z-10 -mt-1.5"><Diamond size={13} /></motion.span>
        {stops.map((s) => (
          <a key={s.id} href={`#${s.id}`} aria-current={active === s.id || undefined} className="group relative flex items-center gap-3 text-xs font-semibold">
            <span className="ml-[3px] size-[7px] rotate-45 border border-slate bg-white" />
            <span className={`max-w-28 bg-white/90 px-1 leading-tight transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 ${active === s.id ? "opacity-100" : "opacity-0"}`}>{s.label}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}

/** Track with a diamond at the current value. */
export function ProgressLine({ value, dark = false, label }: { value: number; dark?: boolean; label: string }) {
  const v = Math.min(100, Math.max(0, value));
  return (
    <div role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="relative mx-[7px] h-4">
      <span className={`absolute inset-x-[-7px] top-1/2 h-px ${dark ? "bg-white/30" : "bg-line"}`} />
      <motion.span className={`absolute top-1/2 -left-[7px] h-[3px] -translate-y-1/2 ${dark ? "bg-white" : "bg-navy"}`} initial={{ width: 0 }} whileInView={{ width: `calc(${v}% + 7px)` }} viewport={{ once: true }} transition={{ duration: 1.2 }} />
      <motion.span className="absolute top-1/2 -mt-[7px] -ml-[7px]" initial={{ left: "0%" }} whileInView={{ left: `${v}%` }} viewport={{ once: true }} transition={{ duration: 1.2 }}><Diamond className="block" /></motion.span>
    </div>
  );
}
