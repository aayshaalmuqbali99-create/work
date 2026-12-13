"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Maximize } from "lucide-react";

export type Slide = {
  slug: string;
  number: string;
  hallAr: string;
  hallEn: string;
  titleAr: string;
  titleEn: string;
  textAr: string;
  textEn: string;
  photos: { src: string; width: number; height: number }[];
  qr: string;
};

type Item = { kind: "intro" } | { kind: "outro" } | { kind: "piece"; slide: Slide };
const DURATION = { intro: 9000, piece: 15000, outro: 12000 } as const;
const PHOTO_EVERY = 5000;
const RELOAD_AFTER = 30 * 60_000; // pick up newly published pieces
const EASE = [0.22, 1, 0.36, 1] as const;

function Qr({ svg, className }: { svg: string; className?: string }) {
  // Generated on the server by the qrcode library from our own URLs.
  return <div className={className} dangerouslySetInnerHTML={{ __html: svg }} />;
}

function Brand() {
  return (
    <div className="flex items-center gap-[1.6vw]">
      <Image src="/brand/omantel-bilingual-white.png" alt="Omantel" width={420} height={120} className="h-[5vh] w-auto" priority />
      <span className="h-[4vh] w-px bg-white/25" />
      <span className="text-[2.4vh] font-bold">إرث وطن <span className="font-medium text-white/40">·</span> <span className="font-medium text-white/60" dir="ltr">Omantel Heritage</span></span>
    </div>
  );
}

function PieceSlide({ s, still, ms }: { s: Slide; still: boolean; ms: number }) {
  const [photo, setPhoto] = useState(0);
  useEffect(() => {
    if (s.photos.length < 2) return;
    const id = setInterval(() => setPhoto((p) => (p + 1) % s.photos.length), PHOTO_EVERY);
    return () => clearInterval(id);
  }, [s.photos.length]);
  const p = s.photos[photo];
  return (
    <div className="grid size-full grid-cols-[44%_56%]">
      {/* Text (start side) */}
      <div className="relative z-10 flex flex-col justify-center gap-[2.4vh] px-[4.5vw] pb-[10vh] pt-[14vh]">
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8, ease: EASE }}
          className="flex flex-wrap items-center gap-[0.8vw] text-[1.9vh] font-semibold">
          <span className="rounded-full bg-[#FF7800] px-[1vw] py-[0.5vh] text-white">{s.hallAr}</span>
          <span className="text-white/60" dir="ltr">{s.hallEn}</span>
          {s.number && <span className="text-white/40"><span aria-hidden="true">· </span><span dir="ltr">{s.number}</span></span>}
        </motion.p>
        <motion.h2 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.9, ease: EASE }}
          className="text-[6vh] font-bold leading-[1.15]">{s.titleAr}</motion.h2>
        {s.textAr && (
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.9, ease: EASE }}
            className="line-clamp-4 text-[2.5vh] leading-relaxed text-white/80">{s.textAr}</motion.p>
        )}
        <motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.8, duration: 0.8, ease: EASE }}
          className="h-[0.5vh] w-[6vw] origin-[right] rounded-full bg-gradient-to-l from-[#FF7800] to-[#FFB15C]" />
        <motion.div dir="ltr" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.95, duration: 0.9, ease: EASE }} className="text-start">
          <p className="text-[3vh] font-semibold leading-snug text-white/90">{s.titleEn}</p>
          {s.textEn && <p className="mt-[1vh] line-clamp-3 text-[2vh] leading-relaxed text-white/55">{s.textEn}</p>}
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3, duration: 0.8 }}
          className="mt-[1.5vh] flex items-center gap-[1.2vw]">
          <Qr svg={s.qr} className="size-[13vh] shrink-0 rounded-[1.4vh] bg-white p-[1.1vh] [&>svg]:size-full" />
          <p className="text-[1.9vh] leading-snug text-white/75">امسح الرمز لتعرف أكثر<br /><span dir="ltr" className="text-white/50">Scan to learn more</span></p>
        </motion.div>
      </div>

      {/* Photo (end side) */}
      <div className="relative overflow-hidden">
        <AnimatePresence>
          <motion.div key={p.src} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.2 }}>
            <Image src={p.src} alt="" fill sizes="60vw" className="scale-125 object-cover opacity-35 blur-3xl" aria-hidden="true" />
            <motion.div className="absolute inset-[7vh_4vw_11vh_4vw]" initial={{ scale: 1 }} animate={{ scale: still ? 1 : 1.07 }} transition={{ duration: ms / 1000, ease: "linear" }}>
              <Image src={p.src} alt={s.titleAr} fill sizes="56vw" priority className="object-contain drop-shadow-[0_3vh_5vh_rgba(0,0,0,0.55)]" />
            </motion.div>
          </motion.div>
        </AnimatePresence>
        <div className="pointer-events-none absolute inset-y-0 start-0 w-[14vw] bg-gradient-to-r from-transparent to-[#0d0b14]" />
      </div>
    </div>
  );
}

function IntroSlide({ photos, still }: { photos: string[]; still: boolean }) {
  return (
    <div className="relative grid size-full place-items-center overflow-hidden text-center">
      <div aria-hidden="true" className="absolute inset-0 grid grid-cols-4 gap-[1.2vw] p-[2vw] opacity-25">
        {photos.slice(0, 8).map((src, i) => (
          <motion.div key={src} className="relative overflow-hidden rounded-[2vh]" initial={{ opacity: 0, y: i % 2 ? 40 : -40 }} animate={{ opacity: 1, y: still ? 0 : i % 2 ? -20 : 20 }} transition={{ duration: 9, ease: "linear", opacity: { duration: 1.5, delay: i * 0.12 } }}>
            <Image src={src} alt="" fill sizes="25vw" className="object-cover" />
          </motion.div>
        ))}
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(13,11,20,0.55)_0%,#0d0b14_70%)]" />
      <div className="relative">
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE }} className="text-[2.4vh] font-semibold tracking-wide text-[#FFB15C]">
          عُمانتل · <span dir="ltr">Omantel</span>
        </motion.p>
        <motion.h1 initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2, duration: 1.2, ease: EASE }}
          className="mt-[1vh] bg-gradient-to-l from-[#FF7800] via-[#FFB15C] to-white bg-clip-text pb-[2vh] text-[17vh] font-bold leading-[1.4] text-transparent">إرث وطن</motion.h1>
        <motion.p dir="ltr" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 1, ease: EASE }} className="text-[4.5vh] font-semibold text-white/90">
          Omantel Heritage
        </motion.p>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1, duration: 1 }} className="mx-auto mt-[3vh] max-w-[60vw] text-[2.6vh] text-white/70">
          رحلة في تاريخ عُمانتل والاتصالات في عُمان
          <span dir="ltr" className="mt-[0.6vh] block text-[2.1vh] text-white/50">A journey through the history of Omantel and telecommunications in Oman</span>
        </motion.p>
      </div>
    </div>
  );
}

function OutroSlide({ qr }: { qr: string }) {
  return (
    <div className="grid size-full place-items-center">
      <div className="flex items-center gap-[5vw]">
        <motion.div initial={{ opacity: 0, scale: 0.85, rotate: -4 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 1, ease: EASE }}>
          <Qr svg={qr} className="size-[36vh] rounded-[3vh] bg-white p-[2.6vh] shadow-[0_0_8vh_rgba(255,120,0,0.35)] [&>svg]:size-full" />
        </motion.div>
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3, duration: 1, ease: EASE }} className="max-w-[44vw]">
          <p className="text-[2.4vh] font-semibold text-[#FFB15C]">متحف عُمانتل · <span dir="ltr">Omantel Museum</span></p>
          <h2 className="mt-[1.5vh] text-[7vh] font-bold leading-tight">اكتشف القصة كاملة على جوالك</h2>
          <p dir="ltr" className="mt-[1vh] text-start text-[3.4vh] font-semibold text-white/80">Discover the full story on your phone</p>
          <p className="mt-[3vh] text-[2.4vh] text-white/65">امسح الرمز لزيارة متحف عُمانتل الرقمي <span dir="ltr" className="block text-white/45">Scan to visit the Omantel digital museum</span></p>
        </motion.div>
      </div>
    </div>
  );
}

export function HeritageScreen({ slides, museumQr }: { slides: Slide[]; museumQr: string }) {
  const reduce = useReducedMotion() ?? false;
  const items: Item[] = [{ kind: "intro" }, ...slides.map((slide) => ({ kind: "piece" as const, slide })), { kind: "outro" }];
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [idle, setIdle] = useState(false);
  const [full, setFull] = useState(false);
  const started = useRef(Date.now());
  const item = items[i % items.length];
  const ms = DURATION[item.kind];

  const go = useCallback((d: number) => setI((x) => (x + d + items.length) % items.length), [items.length]);

  // Advance; after a full loop past the reload time, reload to pick up new pieces.
  useEffect(() => {
    if (paused) return;
    const id = setTimeout(() => {
      if (i === items.length - 1 && Date.now() - started.current > RELOAD_AFTER) window.location.reload();
      else go(1);
    }, ms);
    return () => clearTimeout(id);
  }, [i, ms, paused, go, items.length]);

  // Keep the screen awake, hide the cursor when idle, keyboard control for testing.
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null;
    const wake = async () => {
      try {
        lock = await (navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } }).wakeLock?.request("screen") ?? null;
      } catch {
        /* not supported */
      }
    };
    wake();
    const onVis = () => document.visibilityState === "visible" && wake();
    let t: ReturnType<typeof setTimeout>;
    const onMove = () => {
      setIdle(false);
      clearTimeout(t);
      t = setTimeout(() => setIdle(true), 2500);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") go(1);
      else if (e.key === "ArrowRight") go(-1);
      else if (e.key === " ") setPaused((p) => !p);
    };
    const onFull = () => setFull(!!document.fullscreenElement);
    document.addEventListener("visibilitychange", onVis);
    document.addEventListener("fullscreenchange", onFull);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("keydown", onKey);
    onMove();
    return () => {
      lock?.release().catch(() => {});
      document.removeEventListener("visibilitychange", onVis);
      document.removeEventListener("fullscreenchange", onFull);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("keydown", onKey);
      clearTimeout(t);
    };
  }, [go]);

  const introPhotos = slides.map((s) => s.photos[0].src);

  return (
    <div dir="rtl" className={`fixed inset-0 select-none overflow-hidden bg-[#0d0b14] text-white ${idle ? "cursor-none" : ""}`}
      onClick={() => !document.fullscreenElement && document.documentElement.requestFullscreen?.().catch(() => {})}>
      <div aria-hidden="true" className="pointer-events-none absolute -top-[30vh] start-[20vw] size-[70vh] rounded-full bg-[#FF7800]/15 blur-[14vh]" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-[35vh] -start-[10vw] size-[75vh] rounded-full bg-[#2D13EA]/30 blur-[14vh]" />

      <AnimatePresence>
        <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.2 }}>
          {item.kind === "intro" && <IntroSlide photos={introPhotos} still={reduce} />}
          {item.kind === "outro" && <OutroSlide qr={museumQr} />}
          {item.kind === "piece" && <PieceSlide s={item.slide} still={reduce} ms={ms} />}
        </motion.div>
      </AnimatePresence>

      {item.kind !== "intro" && <div className="absolute start-[4.5vw] top-[5vh] z-20"><Brand /></div>}

      {/* Progress */}
      <div className="absolute inset-x-[4.5vw] bottom-[4vh] z-20 flex gap-[0.5vw]" dir="rtl">
        {items.map((_, k) => (
          <span key={k} className="h-[0.6vh] flex-1 overflow-hidden rounded-full bg-white/15">
            {k < i && <span className="block h-full w-full bg-white/60" />}
            {k === i && (
              <span key={`${i}-${paused}`} className="block h-full origin-[right] bg-[#FF7800]"
                style={{ animation: paused ? "none" : `hs-fill ${ms}ms linear forwards`, transform: paused ? "scaleX(0.5)" : undefined }} />
            )}
          </span>
        ))}
      </div>
      <style>{"@keyframes hs-fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}"}</style>

      {!full && !idle && (
        <p className="absolute bottom-[8vh] left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white/10 px-[1.4vw] py-[1vh] text-[1.8vh] text-white/80 backdrop-blur">
          <Maximize className="size-[2vh]" aria-hidden="true" />اضغط على الشاشة لملء الشاشة · <span dir="ltr">Tap for full screen</span>
        </p>
      )}
    </div>
  );
}
