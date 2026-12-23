import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { adminView } from "@/lib/content";
import { requireAdminPage } from "@/lib/auth";
import { LOCAL } from "@/lib/db";
import { ofYear, totalWeight } from "@/lib/stats";
import { TYPES, applies, isEmpty, str, type RecordType } from "@/lib/types";

/** The overview answers one question: what should I complete next? */
const KEY: Partial<Record<RecordType, string[]>> = { kpi: ["objective", "target", "contribution", "actions", "value"], area: ["summary"], project: ["objective", "contribution", "status"], recognition: ["organisation", "date", "reason"] };
export default async function Studio() {
  const me = await requireAdminPage();
  const { years, records } = await adminView();
  const pending = records.flatMap((r) => r.files).filter((f) => f.access === "private").length;
  return (
    <>
      <h1 className="t-title">Welcome, {me.name.split(" ")[0]}</h1>
      <p className="mt-3 text-slate">{LOCAL ? "Running on this computer. Nothing here is online." : "Changes appear on the portfolio as soon as you save."}</p>
      {!years.length && <div className="mt-10 bg-mist p-8"><h2 className="text-2xl">Start here</h2><p className="mt-3 mb-5 max-w-[60ch]">Load your prepared content file, or add a year and build from scratch.</p><div className="flex flex-wrap gap-3"><Link href="/studio/data" className="btn-main">Load a content file</Link><Link href="/studio/years" className="btn-line">Add a year</Link></div></div>}
      {years.map((y) => {
        const types = (["kpi", "area", "project", "recognition"] as RecordType[]).filter((t) => ofYear(records, y.year, t).length);
        const weight = totalWeight(ofYear(records, y.year, "kpi"));
        const todo = types.flatMap((t) => ofYear(records, y.year, t).map((r) => {
          const need = TYPES[t].fields.filter((f) => KEY[t]!.includes(f.key) && applies(f.when, r.data) && isEmpty(r.data[f.key])).map((f) => f.label.toLowerCase());
          const files = !r.files.length && t !== "area" ? [t === "recognition" ? "certificate" : str(r.data, "format") === "Digital platform" ? "screenshots" : "evidence"] : [];
          return { r, need: [...need, ...files] };
        })).filter((x) => x.need.length);
        return (
          <section key={y.year} className="mt-12">
            <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1 border-b-2 border-navy pb-3"><h2 className="text-3xl">{y.year}</h2><span className="font-semibold">{y.data.title}</span><Link className="link ml-auto text-[0.95rem]" href={`/studio/years?year=${y.year}`}>Year settings</Link></div>
            {weight !== 100 && weight > 0 && <p className="mt-4 border-l-4 border-orange bg-orange/10 px-4 py-3">KPI weights total <b>{weight}%</b>. They must total 100%. <Link className="link" href={`/studio/kpi?year=${y.year}`}>Fix weights</Link></p>}
            {todo.length ? <><p className="mt-5 mb-2 font-semibold">Still to add</p><ul>{todo.map(({ r, need }) => <li key={r.id}><Link href={`/studio/${r.type}/${r.id}`} className="group flex items-center gap-4 border-b border-line py-3 hover:bg-mist"><span className="min-w-0 flex-1"><b className="block" dir="auto">{r.title}</b><span className="text-[0.95rem] text-slate">{need.join(", ")}</span></span><ArrowRight size={18} className="transition-transform group-hover:translate-x-1" /></Link></li>)}</ul></> : <p className="mt-5 text-slate">{types.length ? "Everything essential is in place." : <>Nothing recorded yet. Begin with <Link className="link" href={`/studio/objective?year=${y.year}`}>personal objectives</Link>, the <Link className="link" href={`/studio/initiative?year=${y.year}`}>roadmap</Link> or the <Link className="link" href={`/studio/journal?year=${y.year}`}>monthly journal</Link>.</>}</p>}
          </section>
        );
      })}
      {!!pending && <p className="mt-10 text-slate">{pending} uploaded {pending === 1 ? "file is" : "files are"} still private. Open each page to approve files for managers.</p>}
    </>
  );
}
