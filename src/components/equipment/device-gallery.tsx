"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

type Photo = { src: string; width: number; height: number };

/** Main photo with clickable thumbnails. */
export function DeviceGallery({ photos, alt, dark = false }: { photos: Photo[]; alt: string; dark?: boolean }) {
  const [i, setI] = useState(0);
  const cur = photos[i] ?? photos[0];
  if (!cur) return null;
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className={cn("grid h-64 w-full place-items-center overflow-hidden rounded-xl", dark ? "bg-white/5" : "bg-canvas")}>
        <Image key={cur.src} src={cur.src} alt={alt} width={cur.width} height={cur.height} className="ls-enter max-h-64 w-auto object-contain" />
      </div>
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
                <Image src={p.src} alt="" width={p.width} height={p.height} className="h-14 w-14 object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
