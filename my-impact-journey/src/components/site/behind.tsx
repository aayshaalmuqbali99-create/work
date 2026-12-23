"use client";
import Link from "next/link";
import { useState } from "react";
import { X } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Gallery, src } from "@/components/ui/viewer";
import { list, str, type Rec } from "@/lib/types";

export function Equipment({ items, projects, edit }: { items: Rec[]; projects: Record<string, { title: string; href: string }[]>; edit: boolean }) {
  const [on, setOn] = useState<Rec | null>(null);
  return (
    <>
      <ul className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8">
        {items.map((e) => {
          const photo = e.files.find((f) => f.slot === "gallery");
          return (
            <li key={e.id} className="w-[78vw] max-w-96 shrink-0 snap-start sm:w-96">
              <button onClick={() => setOn(e)} className="group block w-full cursor-pointer text-left">
                <span className="block aspect-[4/5] overflow-hidden bg-mist">{photo ? <img src={src(photo)} alt="" loading="lazy" className="size-full object-cover transition-transform duration-700 ease-glide group-hover:scale-105" /> : <span className="grid size-full place-items-center px-6 text-center text-slate">Photograph to be added</span>}</span>
                <span className="mt-4 block font-display text-xl font-bold" dir="auto">{e.title}</span>
                <span className="text-slate">{str(e.data, "kind")}{edit && !e.visible && " · Hidden from managers"}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <Modal open={!!on} onClose={() => setOn(null)} label={on?.title ?? ""} className="bg-white">
        {on && (
          <div className="wrap py-6 pb-20">
            <div className="flex justify-end"><button autoFocus className="icon-btn" onClick={() => setOn(null)} aria-label="Close"><X /></button></div>
            <h2 className="t-chapter" dir="auto">{on.title}</h2>
            <p className="mt-3 text-slate">{[str(on.data, "kind"), str(on.data, "ownership")].filter(Boolean).join(" · ")}</p>
            {str(on.data, "purpose") && <p className="t-lead mt-6 max-w-[60ch] whitespace-pre-line" dir="auto">{str(on.data, "purpose")}</p>}
            {!!list(on.data, "skills").length && <p className="mt-6"><b>Skills developed: </b>{list(on.data, "skills").join(", ")}</p>}
            {!!projects[on.id]?.length && <p className="mt-3"><b>Used on: </b>{projects[on.id].map((p, i) => <span key={p.href}>{i > 0 && ", "}<Link className="link" href={p.href}>{p.title}</Link></span>)}</p>}
            {(["gallery", "produced"] as const).map((s) => { const fs = on.files.filter((f) => f.slot === s); return fs.length ? <div key={s} className="mt-12"><h3 className="mb-4 text-2xl">{s === "gallery" ? "The equipment" : "Produced with it"}</h3><Gallery files={fs} /></div> : null; })}
          </div>
        )}
      </Modal>
    </>
  );
}
