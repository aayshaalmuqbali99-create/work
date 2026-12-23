"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus } from "lucide-react";
import { createRecord, moveRecord, purgeRecord, restoreRecord, setVisible, type Result } from "@/app/actions";
import { Message } from "@/components/ui/form";

export function AddButton({ type, year, label, linkTo }: { type: string; year: number | null; label: string; linkTo?: string }) {
  const [busy, go] = useTransition();
  return <button className="btn-main" disabled={busy} onClick={() => go(() => createRecord(type, year, {}, linkTo))}><Plus size={18} />{busy ? "Creating…" : label}</button>;
}
export function RowTools({ id, title, visible, first, last }: { id: string; title: string; visible: boolean; first: boolean; last: boolean }) {
  const [busy, go] = useTransition();
  return (
    <div className="flex shrink-0 items-center" aria-busy={busy}>
      <button className="icon-btn" disabled={first || busy} onClick={() => go(() => moveRecord(id, -1))} aria-label={`Move ${title} up`}><ArrowUp size={18} /></button>
      <button className="icon-btn" disabled={last || busy} onClick={() => go(() => moveRecord(id, 1))} aria-label={`Move ${title} down`}><ArrowDown size={18} /></button>
      <button className={`btn-sm ml-1 inline-flex w-36 cursor-pointer items-center justify-center gap-2 border font-semibold ${visible ? "border-good/40 text-good" : "border-line text-slate"}`} disabled={busy} aria-pressed={visible} onClick={() => go(() => setVisible(id, !visible))} aria-label={`${title}: ${visible ? "visible to managers" : "hidden from managers"}`}>{visible ? <><Eye size={16} />Managers see</> : <><EyeOff size={16} />Hidden</>}</button>
    </div>
  );
}
export function YearSwitch({ years, year, base }: { years: number[]; year: number | null; base: string }) {
  const router = useRouter();
  return <label className="flex items-center gap-3 font-semibold">Year<select className="input !w-auto" value={year ?? ""} onChange={(e) => router.push(`${base}?year=${e.target.value}`)}>{years.map((y) => <option key={y}>{y}</option>)}</select></label>;
}
export function ActionButton({ run, children, confirm, className = "btn-line btn-sm" }: { run: () => Promise<Result | void>; children: React.ReactNode; confirm?: string; className?: string }) {
  const [busy, go] = useTransition();
  const [r, set] = useState<Result>({});
  return <span className="inline-flex flex-col gap-2"><button type="button" className={className} disabled={busy} onClick={() => { if (!confirm || window.confirm(confirm)) go(async () => { set((await run()) ?? {}); }); }}>{busy ? "Please wait…" : children}</button>{(r.error || r.ok) && <Message r={r} />}</span>;
}
export const TrashTools = ({ id, title }: { id: string; title: string }) => <span className="flex flex-wrap gap-2"><ActionButton run={() => restoreRecord(id)}>Restore</ActionButton><ActionButton run={() => purgeRecord(id)} confirm={`Permanently delete “${title}” and its files? This can't be undone.`} className="btn-sm cursor-pointer font-semibold text-bad hover:underline">Delete permanently</ActionButton></span>;
