"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight, Download, Maximize, Minus, Plus, X } from "lucide-react";

type Photo = { src: string; width: number; height: number };
const MIN = 1;
const MAX = 6;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/**
 * Full-screen photo viewer at original resolution:
 * zoom with wheel / pinch / double-click / buttons, drag to pan, arrows and keyboard to switch photos.
 */
export function PhotoLightbox({ photos, index, alt, onClose }: { photos: Photo[]; index: number; alt: string; onClose: () => void }) {
  const t = useTranslations("Equipment");
  const [i, setI] = useState(index);
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [loaded, setLoaded] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; scale: number } | null>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const photo = photos[i];

  const reset = useCallback(() => {
    setScale(1);
    setPos({ x: 0, y: 0 });
  }, []);
  const go = useCallback(
    (d: number) => {
      setI((v) => (v + d + photos.length) % photos.length);
      setLoaded(false);
      reset();
    },
    [photos.length, reset],
  );
  /** Zoom around a point given in stage coordinates (relative to the centre). */
  const zoomAt = useCallback((next: number, cx = 0, cy = 0) => {
    setScale((s) => {
      const ns = clamp(next, MIN, MAX);
      setPos((p) => (ns === 1 ? { x: 0, y: 0 } : { x: cx - ((cx - p.x) * ns) / s, y: cy - ((cy - p.y) * ns) / s }));
      return ns;
    });
  }, []);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(document.dir === "rtl" ? -1 : 1);
      else if (e.key === "ArrowLeft") go(document.dir === "rtl" ? 1 : -1);
      else if (e.key === "+" || e.key === "=") zoomAt(scale * 1.4);
      else if (e.key === "-") zoomAt(scale / 1.4);
      else if (e.key === "0") reset();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, go, zoomAt, reset, scale]);

  // Wheel zoom (non-passive so the page does not scroll).
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomAt(scale * (e.deltaY < 0 ? 1.2 : 1 / 1.2), e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [scale, zoomAt]);

  const local = (e: React.PointerEvent) => {
    const r = stage.current!.getBoundingClientRect();
    return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 };
  };

  if (!photo) return null;
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={alt} className="fixed inset-0 z-[100] flex flex-col bg-black text-white">
      <div className="flex items-center gap-2 p-3">
        <span className="text-sm text-white/70" dir="ltr">{i + 1} / {photos.length}</span>
        <span className="ms-2 hidden text-xs text-white/50 sm:inline">{t("zoomHint")}</span>
        <div className="ms-auto flex gap-1.5">
          <Btn label={t("zoomOut")} onClick={() => zoomAt(scale / 1.4)}><Minus className="size-5" /></Btn>
          <span className="grid min-w-14 place-items-center text-sm" dir="ltr">{Math.round(scale * 100)}%</span>
          <Btn label={t("zoomIn")} onClick={() => zoomAt(scale * 1.4)}><Plus className="size-5" /></Btn>
          <Btn label={t("zoomReset")} onClick={reset}><Maximize className="size-5" /></Btn>
          <a href={photo.src} download className="grid size-10 place-items-center rounded-full bg-white/10 hover:bg-white/20" aria-label={t("download")} title={t("download")}><Download className="size-5" /></a>
          <Btn label={t("close")} onClick={onClose}><X className="size-5" /></Btn>
        </div>
      </div>

      <div
        ref={stage}
        className="relative flex-1 touch-none select-none overflow-hidden"
        style={{ cursor: scale > 1 ? (drag.current ? "grabbing" : "grab") : "zoom-in" }}
        onDoubleClick={(e) => (scale > 1 ? reset() : zoomAt(2.5, local(e as unknown as React.PointerEvent).x, local(e as unknown as React.PointerEvent).y))}
        onPointerDown={(e) => {
          (e.target as Element).setPointerCapture?.(e.pointerId);
          pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (pointers.current.size === 2) {
            const [a, b] = [...pointers.current.values()];
            pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), scale };
            drag.current = null;
          } else drag.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y };
        }}
        onPointerMove={(e) => {
          if (!pointers.current.has(e.pointerId)) return;
          pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (pinch.current && pointers.current.size === 2) {
            const [a, b] = [...pointers.current.values()];
            const r = stage.current!.getBoundingClientRect();
            const cx = (a.x + b.x) / 2 - r.left - r.width / 2;
            const cy = (a.y + b.y) / 2 - r.top - r.height / 2;
            zoomAt((pinch.current.scale * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.current.dist, cx, cy);
          } else if (drag.current && scale > 1) {
            setPos({ x: drag.current.px + e.clientX - drag.current.x, y: drag.current.py + e.clientY - drag.current.y });
          }
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          pointers.current.delete(e.pointerId);
          if (pointers.current.size < 2) pinch.current = null;
          // Swipe to change photo when not zoomed.
          if (d && scale === 1 && Math.abs(e.clientX - d.x) > 60) go((e.clientX - d.x < 0 ? 1 : -1) * (document.dir === "rtl" ? -1 : 1));
          drag.current = null;
        }}
        onPointerCancel={(e) => {
          pointers.current.delete(e.pointerId);
          pinch.current = null;
          drag.current = null;
        }}
      >
        {!loaded && <span className="absolute left-1/2 top-1/2 size-10 -translate-x-1/2 -translate-y-1/2 animate-spin rounded-full border-4 border-white/20 border-t-white" />}
        {/* eslint-disable-next-line @next/next/no-img-element -- original full-resolution file, no resizing */}
        <img
          key={photo.src}
          src={photo.src}
          alt={alt}
          draggable={false}
          onLoad={() => setLoaded(true)}
          className="absolute left-1/2 top-1/2 max-h-full max-w-full object-contain transition-transform duration-75 will-change-transform"
          style={{ transform: `translate(-50%, -50%) translate(${pos.x}px, ${pos.y}px) scale(${scale})`, opacity: loaded ? 1 : 0 }}
        />
        {photos.length > 1 && (
          <>
            <button type="button" aria-label={t("prev")} onClick={() => go(-1)} className="absolute start-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/25">
              <ChevronLeft className="size-7 rtl:rotate-180" />
            </button>
            <button type="button" aria-label={t("next")} onClick={() => go(1)} className="absolute end-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/25">
              <ChevronRight className="size-7 rtl:rotate-180" />
            </button>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div className="flex justify-center gap-2 overflow-x-auto p-3">
          {photos.map((p, k) => (
            <button key={p.src} type="button" onClick={() => { setI(k); setLoaded(false); reset(); }} aria-current={k === i} className={`shrink-0 overflow-hidden rounded-lg border-2 ${k === i ? "border-[#3FB8BE]" : "border-white/10"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.src} alt="" className="h-14 w-14 object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>,
    document.body,
  );
}

function Btn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className="grid size-10 place-items-center rounded-full bg-white/10 hover:bg-white/20">
      {children}
    </button>
  );
}
