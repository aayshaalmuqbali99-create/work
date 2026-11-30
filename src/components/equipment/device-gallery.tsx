"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ZoomIn } from "lucide-react";
import { PhotoLightbox } from "./photo-lightbox";
import { cn } from "@/lib/utils";

type Photo = { src: string; width: number; height: number };

/** Main photo with clickable thumbnails; click the photo to open a full-resolution zoom viewer. */
export function DeviceGallery({ photos, alt, dark = false }: { photos: Photo[]; alt: string; dark?: boolean }) {
  const t = useTranslations("Equipment");
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const cur = photos[i] ?? photos[0];
  if (!cur) return null;
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t("zoomOpen")}
        className={cn("group relative grid h-64 w-full cursor-zoom-in place-items-center overflow-hidden rounded-xl", dark ? "bg-white/5" : "bg-canvas")}
      >
        <Image key={cur.src} src={cur.src} alt={alt} width={cur.width} height={cur.height} quality={90} sizes="(min-width: 1536px) 220px, 90vw" className="ls-enter max-h-64 w-auto object-contain transition duration-300 group-hover:scale-[1.03]" />
        <span className="absolute bottom-2 end-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">
          <ZoomIn className="size-4" />
          {t("zoomOpen")}
        </span>
      </button>
      {photos.length > 1 && (
        <ul className="flex flex-wrap justify-center gap-2">
          {photos.map((p, k) => (
            <li key={p.src}>
              <button
                type="button"
                onClick={() => setI(k)}
                aria-label={`${alt} ${k + 1}`}
                aria-current={k === i}
                className={cn("block overflow-hidden rounded-lg border-2 transition", k === i ? "border-[#3FB8BE]" : dark ? "border-white/10 hover:border-white/40" : "border-line hover:border-teal")}
              >
                <Image src={p.src} alt="" width={p.width} height={p.height} sizes="56px" className="h-14 w-14 object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {open && <PhotoLightbox photos={photos} index={i} alt={alt} onClose={() => setOpen(false)} />}
    </div>
  );
}
