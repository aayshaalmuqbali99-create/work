"use client";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";

/** One large diamond, holding the portrait when there is one, with the logo's orange diamond at its peak. */
export function HeroArt({ portrait, name }: { portrait?: string; name: string }) {
  const still = useReducedMotion();
  const mx = useMotionValue(0), my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 60, damping: 18 }), y = useSpring(my, { stiffness: 60, damping: 18 });
  const near = { x: useTransform(x, (v) => v * 26), y: useTransform(y, (v) => v * 26) };
  const far = { x: useTransform(x, (v) => v * -14), y: useTransform(y, (v) => v * -14) };
  return (
    <div className="absolute inset-0" onPointerMove={(e) => { if (still || e.pointerType !== "mouse") return; const r = e.currentTarget.getBoundingClientRect(); mx.set((e.clientX - r.left) / r.width - 0.5); my.set((e.clientY - r.top) / r.height - 0.5); }}>
      <svg viewBox="0 0 600 640" className="size-full overflow-visible" role={portrait ? "img" : undefined} aria-hidden={!portrait} aria-label={portrait ? name : undefined}>
        <defs><clipPath id="big"><path d="M300 90 540 330 300 570 60 330Z" /></clipPath></defs>
        <motion.g style={far}>
          {[0, 1, 2].map((i) => <motion.path key={i} d="M300 90 540 330 300 570 60 330Z" fill="none" stroke="var(--color-line)" strokeWidth="1.5" style={{ transformOrigin: "300px 330px" }} initial={{ scale: 1, opacity: 0 }} animate={{ scale: 1.13 + i * 0.14, opacity: 1 }} transition={{ delay: 0.5 + i * 0.12, duration: 1.4 }} />)}
        </motion.g>
        <motion.g style={{ transformOrigin: "300px 330px" }} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.2 }}>
          <path d="M300 90 540 330 300 570 60 330Z" fill="var(--color-navy)" />
          {portrait ? <image href={portrait} x="60" y="90" width="480" height="480" preserveAspectRatio="xMidYMid slice" clipPath="url(#big)" /> : (
            <g clipPath="url(#big)">
              <motion.path d="M20 450C100 445 130 396 190 388S245 348 292 342S362 296 398 262 500 190 580 176" fill="none" stroke="#fff" strokeWidth="3" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.8, duration: 2 }} />
              {[[190, 388], [292, 342], [398, 262]].map(([cx, cy], i) => <motion.path key={i} d={`M${cx} ${cy - 11} ${cx + 11} ${cy} ${cx} ${cy + 11} ${cx - 11} ${cy}Z`} fill="var(--color-navy)" stroke="#fff" strokeWidth="3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 + i * 0.35 }} />)}
            </g>
          )}
        </motion.g>
        <motion.g style={near}><motion.path d="M300 0 372 72 300 144 228 72Z" fill="var(--color-orange)" initial={{ y: -90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.7, type: "spring", stiffness: 90, damping: 12 }} /></motion.g>
      </svg>
    </div>
  );
}
