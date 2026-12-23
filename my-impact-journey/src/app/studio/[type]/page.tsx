import Link from "next/link";
import { notFound } from "next/navigation";
import { AddButton, RowTools, YearSwitch } from "@/components/studio/bits";
import { requireAdminPage } from "@/lib/auth";
import { adminView } from "@/lib/content";
import { totalWeight } from "@/lib/stats";
import { RECORD_TYPES, TYPES, num, str, type Rec, type RecordType } from "@/lib/types";

const detail = (r: Rec) => [r.type === "kpi" && num(r.data, "weight") !== null && `Weight ${num(r.data, "weight")}%`, str(r.data, "quarter"), str(r.data, "month"), str(r.data, "format") || str(r.data, "kind"), str(r.data, "status"), r.files.length && `${r.files.length} file${r.files.length > 1 ? "s" : ""}`].filter(Boolean).join(" · ");

export default async function ListPage({ params, searchParams }: { params: Promise<{ type: string }>; searchParams: Promise<{ year?: string }> }) {
  await requireAdminPage();
  const type = (await params).type as RecordType;
  if (!RECORD_TYPES.includes(type)) notFound();
  const def = TYPES[type];
  const { years, records } = await adminView();
  const all = years.map((y) => y.year), wanted = Number((await searchParams).year);
  const forward = ["objective", "initiative", "development", "journal"].includes(type);
  const now = new Date().getFullYear();
  const year = !def.yearly ? null : all.includes(wanted) ? wanted : forward ? (all.find((y) => y > now) ?? all.at(-1) ?? null) : all.includes(now) ? now : (all.at(-1) ?? null);
  const items = records.filter((r) => r.type === type && r.year === year);
  const total = totalWeight(items);
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-5"><div><h1 className="t-title">{def.many}</h1><p className="mt-2 max-w-[56ch] text-slate">{def.about}</p></div><div className="flex flex-wrap items-center gap-4">{def.yearly && !!all.length && <YearSwitch years={all} year={year} base={`/studio/${type}`} />}{(!def.yearly || year) && <AddButton type={type} year={year} label={`Add ${def.one.toLowerCase().replace("kpi", "KPI")}`} />}</div></div>
      {def.yearly && !year && <p className="mt-10">Add a year first. <Link className="link" href="/studio/years">Years and sections</Link></p>}
      {type === "kpi" && !!items.length && <p role="status" className={`mt-8 border-l-4 px-4 py-3 ${total === 100 ? "border-good bg-good/5" : "border-orange bg-orange/10"}`}>Total weight: <b>{total}%</b>. {total === 100 ? "Correct." : `Assign the remaining ${Math.round((100 - total) * 100) / 100}% so the total is exactly 100%.`}</p>}
      <ul className="mt-8">{items.map((r, i) => <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line py-3 last:border-b"><Link href={`/studio/${type}/${r.id}`} className="group min-w-56 flex-1 py-1"><b className="block font-display text-lg group-hover:text-blue" dir="auto">{r.title}</b><span className="text-[0.95rem] text-slate">{detail(r)}</span></Link><RowTools id={r.id} title={r.title} visible={r.visible} first={!i} last={i === items.length - 1} /></li>)}</ul>
      {!items.length && (year || !def.yearly) && <p className="border-y border-line py-10 text-slate">Nothing here yet{year ? ` for ${year}` : ""}.</p>}
    </>
  );
}
