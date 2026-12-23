"use client";
import Link from "next/link";
import { FileText, Maximize2 } from "lucide-react";
import { src, useViewer } from "@/components/ui/viewer";
import { fmtDate, str, type Rec } from "@/lib/types";

/** Framed certificates on a wall. Without an upload the frame states that the certificate is still to come. */
export function RecognitionWall({ items, links, edit }: { items: Rec[]; links: Record<string, { title: string; href: string }[]>; edit: boolean }) {
  const open = useViewer();
  return (
    <ul className="grid gap-x-10 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
      {items.map((r) => {
        const cert = r.files.filter((f) => f.slot === "certificate");
        return (
          <li key={r.id}>
            <button disabled={!cert.length} onClick={() => open(cert)} aria-label={cert.length ? `Open certificate: ${r.title}` : undefined} className="group block w-full cursor-pointer border-[0.7rem] border-navy bg-white p-5 shadow-[0_24px_40px_-20px_rgba(11,26,74,0.45)] disabled:cursor-default">
              <span className="relative grid aspect-[4/3] place-items-center overflow-hidden bg-mist">{cert[0]?.kind === "image" ? <img src={src(cert[0])} alt="" className="size-full object-contain" /> : cert[0] ? <FileText size={56} className="text-blue" /> : <span className="px-6 text-slate">Original certificate to be added</span>}{!!cert.length && <span className="absolute right-0 bottom-0 grid size-11 place-items-center bg-orange opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"><Maximize2 size={20} /></span>}</span>
            </button>
            <h3 className="mt-7 text-2xl" dir="auto">{r.title}</h3>
            <p className="mt-1 text-slate" dir="auto">{[str(r.data, "organisation"), fmtDate(str(r.data, "date"))].filter(Boolean).join(", ")}</p>
            {str(r.data, "reason") && <p className="mt-3 whitespace-pre-line" dir="auto">{str(r.data, "reason")}</p>}
            {!!links[r.id]?.length && <p className="mt-3 text-[0.95rem]">Related: {links[r.id].map((l, i) => <span key={l.href}>{i > 0 && ", "}<Link className="link" href={l.href}>{l.title}</Link></span>)}</p>}
            {edit && <Link href={`/studio/recognition/${r.id}`} className="link no-print mt-3 inline-block text-sm">Edit{!r.visible && " (hidden from managers)"}</Link>}
          </li>
        );
      })}
    </ul>
  );
}
