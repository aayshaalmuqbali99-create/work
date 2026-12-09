"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ZoomIn } from "lucide-react";
import { PhotoLightbox } from "@/components/equipment/photo-lightbox";
import { cn } from "@/lib/utils";

type Photo = { src: string; width: number; height: number; caption: string };

/** Large museum photo with caption and thumbnails; click to open the full-resolution zoom viewer. */
export function MuseumGallery({ photos, alt }: { photos: Photo[]; alt: string }) {
  const t = useTranslations("Museum");
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const cur = photos[i] ?? photos[0];
  if (!cur) return null;
  return (
    <div className="space-y-3">
      <figure>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t("zoom")}
          className="group relative grid h-[22rem] w-full cursor-zoom-in place-items-center overflow-hidden rounded-[22px] bg-[radial-gradient(ellipse_at_50%_40%,#ffffff,#ECECF1_70%)] p-4 sm:h-[30rem]"
        >
          <Image key={cur.src} src={cur.src} alt={cur.caption || alt} fill quality={90} priority sizes="(min-width: 1024px) 720px, 95vw" className="ls-enter object-contain p-4 drop-shadow-xl transition duration-300 group-hover:scale-[1.02]" />
          <span className="absolute bottom-3 end-3 inline-flex items-center gap-1 rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold text-white"><ZoomIn className="size-4" />{t("zoom")}</span>
        </button>
        {cur.caption && <figcaption className="mt-2 text-sm text-muted">{cur.caption}</figcaption>}
      </figure>
      {photos.length > 1 && (
        <ul className="grid grid-cols-5 gap-2 sm:grid-cols-6">
          {photos.map((p, k) => (
            <li key={p.src}>
              <button
                type="button"
                onClick={() => setI(k)}
                aria-label={p.caption || `${alt} ${k + 1}`}
                aria-current={k === i}
                className={cn("block aspect-square w-full overflow-hidden rounded-xl border-2 transition", k === i ? "border-[#2D13EA]" : "border-transparent hover:border-line")}
              >
                <Image src={p.src} alt="" width={p.width} height={p.height} sizes="96px" className="size-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {open && <PhotoLightbox photos={photos} index={i} alt={alt} onClose={() => setOpen(false)} />}
    </div>
  );
}
