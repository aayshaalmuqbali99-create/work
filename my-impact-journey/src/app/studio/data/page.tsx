import { Download } from "lucide-react";
import { TrashTools } from "@/components/studio/bits";
import { ImportForm } from "@/components/studio/settings";
import { requireAdminPage } from "@/lib/auth";
import { adminView } from "@/lib/content";
import { q } from "@/lib/db";
import { TYPES, type RecordType } from "@/lib/types";
export default async function DataPage() {
  await requireAdminPage();
  const { years } = await adminView();
  const trash = await q<{ id: string; title: string; type: RecordType; year: number | null }>("SELECT id, title, type, year FROM records WHERE deleted_at IS NOT NULL ORDER BY deleted_at DESC");
  const dl = (href: string, title: string, text: string) => <li className="flex flex-wrap items-center justify-between gap-4 border-t border-line py-4 last:border-b"><span><b>{title}</b><span className="block max-w-[56ch] text-[0.95rem] text-slate">{text}</span></span><a href={href} className="btn-line btn-sm"><Download size={16} />Download</a></li>;
  return (
    <>
      <h1 className="t-title">Backup and export</h1>
      <ul className="mt-8">{dl("/api/export?type=full", "Full backup", "All content and every uploaded file. Includes private files, so keep it somewhere safe.")}{dl("/api/export?type=data", "Content only", "Text and settings without the files.")}{dl("/api/export?type=excel", "Excel report", "Every record in a workbook, one sheet for each kind.")}{years.map((y) => <span key={y.year} className="contents">{dl(`/api/summary/${y.year}`, `Executive summary ${y.year}`, "One-page PDF.")}</span>)}</ul>
      <h2 className="mt-14 mb-5 text-2xl">Import</h2><div className="max-w-xl"><ImportForm /></div>
      <h2 className="mt-14 mb-2 text-2xl">Trash</h2>{trash.length ? <ul>{trash.map((t) => <li key={t.id} className="flex flex-wrap items-center justify-between gap-4 border-t border-line py-3"><span><b dir="auto">{t.title}</b><span className="block text-[0.95rem] text-slate">{TYPES[t.type].one}{t.year && `, ${t.year}`}</span></span><TrashTools id={t.id} title={t.title} /></li>)}</ul> : <p className="text-slate">The trash is empty.</p>}
    </>
  );
}
