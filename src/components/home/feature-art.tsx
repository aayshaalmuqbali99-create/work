/**
 * Animated illustrations for the three homepage highlights, drawn in the Omantel palette.
 * Pure SVG + CSS (no JS); animations stop when the visitor prefers reduced motion.
 */
type Kind = "learn" | "reuse" | "sustain";

const TILE: Record<Kind, string> = {
  learn: "from-[#2D13EA] to-[#7A6CFF] shadow-[0_22px_45px_-14px_rgba(45,19,234,0.6)]",
  reuse: "from-[#FF7800] to-[#FFC000] shadow-[0_22px_45px_-14px_rgba(255,120,0,0.6)]",
  sustain: "from-[#1FB86A] to-[#40E2D2] shadow-[0_22px_45px_-14px_rgba(31,184,106,0.6)]",
};
const RING: Record<Kind, string> = { learn: "border-[#2D13EA]", reuse: "border-[#FF7800]", sustain: "border-[#1FB86A]" };

export function FeatureArt({ kind }: { kind: Kind }) {
  return (
    <span className="relative grid size-32 place-items-center" aria-hidden="true">
      <span className={`ls-ping absolute inset-0 rounded-[34px] border-2 ${RING[kind]}`} />
      <span
        className={`relative grid size-32 place-items-center overflow-hidden rounded-[34px] bg-gradient-to-br ${TILE[kind]} transition-transform duration-500 ease-out group-hover:-rotate-3 group-hover:scale-105`}
      >
        <span className="absolute -end-6 -top-6 size-20 rounded-full bg-white/15" />
        <span className="absolute -bottom-8 -start-4 size-16 rounded-full bg-white/10" />
        <svg viewBox="0 0 120 120" className="relative size-28">
          {kind === "learn" && <Learn />}
          {kind === "reuse" && <Reuse />}
          {kind === "sustain" && <Sustain />}
        </svg>
      </span>
    </span>
  );
}

/** Lab screen with a live signal, a graduation cap, and the orange brand spark orbiting it. */
function Learn() {
  return (
    <>
      <g className="ls-bob">
        <path d="M60 14 88 26 60 38 32 26Z" fill="#fff" />
        <path d="M44 31v8c0 5 32 5 32 0v-8l-16 7z" fill="#fff" opacity=".85" />
        <path d="M86 27v12" stroke="#FF7800" strokeWidth="3" strokeLinecap="round" />
        <circle cx="86" cy="41" r="3" fill="#FF7800" />
      </g>
      <rect x="26" y="48" width="68" height="40" rx="9" fill="#ffffff22" stroke="#fff" strokeWidth="4" />
      <polyline className="ls-wave" points="32,70 42,70 47,58 53,80 59,62 64,74 69,66 76,70 88,70" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M60 88v8M46 98h28" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <g className="ls-orbit">
        <rect x="100" y="56" width="10" height="10" transform="rotate(45 105 61)" fill="#FF7800" stroke="#fff" strokeWidth="1.5" />
      </g>
    </>
  );
}

/** Two arrows that keep circling a device: equipment given a second life. */
function Reuse() {
  return (
    <>
      <g className="ls-spin">
        <path d="M24 60a36 36 0 0 1 62-25" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
        <path d="M88 24v14H74" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M96 60a36 36 0 0 1-62 25" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
        <path d="M32 96V82h14" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g className="ls-bob">
        <rect x="42" y="46" width="36" height="28" rx="6" fill="#fff" />
        <rect x="47" y="51" width="16" height="10" rx="2" fill="#2D13EA" />
        <polyline points="48,57 52,57 54,53 57,59 59,56 62,56" fill="none" stroke="#40E2D2" strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="70" cy="54" r="3" fill="#FF7800" />
        <circle cx="70" cy="64" r="3" fill="#2D13EA" />
        <rect x="47" y="65" width="16" height="3" rx="1.5" fill="#B9B9B9" />
      </g>
    </>
  );
}

/** A plant growing out of a circuit: longer life for resources. */
function Sustain() {
  return (
    <>
      <circle className="ls-ripple" cx="60" cy="92" r="10" fill="none" stroke="#fff" strokeWidth="2" />
      <circle className="ls-ripple ls-ripple-2" cx="60" cy="92" r="10" fill="none" stroke="#fff" strokeWidth="2" />
      <path d="M18 98h28l6-6h16l6 6h28" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="18" cy="98" r="4" fill="#FF7800" />
      <circle cx="102" cy="98" r="4" fill="#FF7800" />
      <g className="ls-grow">
        <path d="M60 92V50" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        <path className="ls-sway-l" d="M60 66C46 66 34 56 34 40c16 0 26 10 26 26z" fill="#fff" />
        <path className="ls-sway-r" d="M60 56c0-18 12-30 30-30 0 18-12 30-30 30z" fill="#fff" opacity=".92" />
        <path d="M60 66 44 50M60 56l18-18" stroke="#1FB86A" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </>
  );
}
