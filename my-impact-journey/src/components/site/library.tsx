"use client";
import Link from "next/link";
import { useState } from "react";
import { PROJECT_STATUS } from "@/lib/types";
import { Diamond } from "@/components/ui/motion";

export type LibraryItem = { id: string; title: string; year: number | null; category: string; department: string; status: string; format: string; cover?: string; done: boolean; hidden: boolean };
const KEYS = [["year", "Year"], ["category", "Category"], ["status", "Status"], ["department", "Department"]] as const;

export function Library({ items }: { items: LibraryItem[] }) {
  const [f, setF] = useState<Record<string, string>>({});
  const [text, setText] = useState("");
  const shown = items.filter((i) => KEYS.every(([k]) => !f[k] || String(i[k] ?? "") === f[k]) && i.title.toLowerCase().includes(text.toLowerCase()));
  const options = (k: (typeof KEYS)[number][0]) => { const v = [...new Set(items.map((i) => String(i[k] ?? "")).filter(Boolean))]; return k === "status" ? PROJECT_STATUS.filter((s) => v.includes(s)) : v.sort(); };
  return (
    <>
      <div className="mb-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <label><span className="label">Find</span><input className="input" type="search" placeholder="Project title" value={text} onChange={(e) => setText(e.target.value)} /></label>
        {KEYS.map(([k, label]) => <label key={k}><span className="label">{label}</span><select className="input" value={f[k] ?? ""} onChange={(e) => setF({ ...f, [k]: e.target.value })}><option value="">All</option>{options(k).map((o) => <option key={o}>{o}</option>)}</select></label>)}
      </div>
      <p className="mb-4 text-slate" role="status">{shown.length} {shown.length === 1 ? "project" : "projects"}</p>
      <ul>{shown.map((p) => (
        <li key={p.id}><Link href={`/projects/${p.id}`} className="group grid grid-cols-[5.5rem_1fr] items-center gap-x-6 gap-y-1 border-t border-line py-5 sm:grid-cols-[11rem_1fr_auto]">
          <span className="aspect-[16/10] overflow-hidden bg-mist">{p.cover ? <img src={p.cover} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" /> : <span className="grid size-full place-items-center"><Diamond size={20} filled={p.done} className="text-slate/50" /></span>}</span>
          <span><span className="block font-display text-xl font-bold group-hover:text-blue sm:text-2xl" dir="auto">{p.title}</span><span className="text-slate" dir="auto">{[p.format, p.category, p.department].filter(Boolean).join(" · ")}{p.hidden && " · Hidden from managers"}</span></span>
          <span className="col-start-2 text-[0.95rem] sm:col-start-3 sm:text-right"><b className="font-display text-lg">{p.year}</b>{p.status && <span className="ml-3 sm:ml-0 sm:block">{p.status}</span>}</span>
        </Link></li>
      ))}</ul>
      {!shown.length && !!items.length && <p className="border-t border-line py-10">No projects match these filters. <button className="link cursor-pointer" onClick={() => { setF({}); setText(""); }}>Clear filters</button></p>}
    </>
  );
}
