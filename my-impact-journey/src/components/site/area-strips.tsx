"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";

export type AreaCard = { id: string; title: string; summary: string; cover?: string; hidden: boolean };

/** Six doors: the active one opens wide. A stacked list on small screens. */
export function AreaStrips({ year, areas }: { year: number; areas: AreaCard[] }) {
  const [on, setOn] = useState(0);
  return (
    <div className="flex flex-col gap-1.5 lg:h-[34rem] lg:flex-row">
      {areas.map((a, i) => {
        const active = i === on;
        return (
          <Link key={a.id} href={`/y/${year}/area/${a.id}`} onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)} onFocus={() => setOn(i)} style={{ flexGrow: active ? 5.5 : 1 }}
            className={`group relative min-w-0 basis-auto overflow-hidden transition-[flex-grow,background-color] duration-700 ease-glide lg:basis-0 ${active ? "bg-navy text-white" : "bg-navy text-white lg:bg-mist lg:text-navy"}`}>
            {a.cover && <><img src={a.cover} alt="" className="absolute inset-0 size-full object-cover" /><span className={`absolute inset-0 bg-linear-to-t transition-opacity duration-500 ${active ? "from-navy from-15% via-navy/75 via-50% to-navy/5" : "from-navy to-navy/45"}`} /></>}
            {!a.cover && <span aria-hidden className={`absolute -right-24 -bottom-24 size-72 rotate-45 border-[3rem] transition-opacity duration-700 ${active ? "border-navy-2 opacity-100" : "border-navy-2 lg:opacity-0"}`} />}
            <span className={`relative flex h-full min-h-56 flex-col p-6 sm:p-8 lg:absolute lg:inset-y-0 lg:left-0 lg:w-[34rem] lg:max-w-[44vw] ${a.cover ? "text-white" : ""}`}>
              <span className={`mb-auto block size-4 rotate-45 border-2 border-orange ${active ? "bg-orange" : ""}`} />
              <span className={`block transition-opacity duration-300 ${active ? "lg:opacity-100 lg:delay-200" : "lg:opacity-0"}`}>
                <span className="mt-10 block font-display text-2xl leading-tight font-extrabold sm:text-4xl" dir="auto">{a.title}</span>
                {a.summary && <span className="mt-4 line-clamp-4 block max-w-[44ch] text-white/85" dir="auto">{a.summary}</span>}
                <span className="mt-6 inline-flex items-center gap-2 font-semibold">Explore<ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />{a.hidden && <span className="ml-3 text-sm font-normal">Hidden from managers</span>}</span>
              </span>
            </span>
            <span aria-hidden className={`absolute bottom-8 left-1/2 hidden origin-left -rotate-90 font-display text-xl font-bold whitespace-nowrap transition-opacity duration-300 lg:block ${a.cover ? "text-white" : ""} ${active ? "opacity-0" : "opacity-100 delay-200"}`}>{a.title}</span>
          </Link>
        );
      })}
    </div>
  );
}
