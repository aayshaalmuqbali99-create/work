import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download } from "lucide-react";
import { EditLink, Missing } from "@/components/site/shell";
import { view } from "@/lib/content";
import { hrefOf } from "@/lib/present";
import { buildSummary } from "@/lib/summary";
import type { Rec } from "@/lib/types";

const Evidence = ({ items }: { items: Rec[] }) => (items.length ? <p className="mt-2 text-[0.95rem]">Evidence: {items.map((r, i) => <span key={r.id}>{i > 0 && ", "}<Link className="link" href={hrefOf(r)}>{r.title}</Link></span>)}</p> : null);

export default async function SummaryPage({ params }: { params: Promise<{ year: string }> }) {
  const n = Number((await params).year);
  const { years, records, copy, edit } = await view();
  const y = years.find((x) => x.year === n);
  if (!y) notFound();
  const s = buildSummary(y, records, copy);
  const empty = s.sections.filter((x) => !x.items.length).map((x) => x.title.toLowerCase());
  return (
    <div className="wrap py-10 lg:py-14">
      <div className="no-print mb-12 flex flex-wrap items-center justify-between gap-4"><Link href={`/y/${n}`} className="inline-flex items-center gap-2 font-semibold hover:text-blue"><ArrowLeft size={18} />{n}</Link><a href={`/api/summary/${n}`} className="btn-main"><Download size={18} />Download PDF</a></div>
      <header className="flex flex-wrap items-end justify-between gap-8 border-b-4 border-navy pb-8"><div><h1 className="t-chapter" dir="auto">{copy.name}</h1><p className="mt-4 text-lg" dir="auto">{copy.summaryTitle} {n}. {copy.department}, {copy.organisation}</p></div>{s.result !== null && <p className="text-right"><span className="t-num block text-8xl">{s.result}%</span><span className="mt-3 block font-semibold">KPI achievement</span></p>}</header>
      <div className="grid gap-x-16 gap-y-10 py-10 lg:grid-cols-[1.15fr_1fr]">
        <section>
          <h2 className="mb-4 text-2xl">Official KPI achievement</h2>
          {s.kpis.length ? <table className="w-full text-left"><thead><tr className="border-b border-navy text-sm"><th className="py-2 font-semibold">KPI</th><th className="py-2 pl-4 text-right font-semibold">Weight</th><th className="py-2 pl-4 text-right font-semibold">Achievement</th></tr></thead><tbody>{s.kpis.map((k) => <tr key={k.id} className="border-b border-line"><td className="py-3" dir="auto"><Link className="font-semibold hover:text-blue" href={`/y/${n}/kpi/${k.id}`}>{k.title}</Link></td><td className="py-3 pl-4 text-right tabular-nums">{k.weight === null ? "–" : `${k.weight}%`}</td><td className="py-3 pl-4 text-right font-bold tabular-nums">{k.achievement === null ? "–" : `${k.achievement}%`}</td></tr>)}</tbody></table> : <p>{s.kpiEmpty}</p>}
          {s.note && <p className="mt-4 text-[0.95rem] text-slate" dir="auto">{s.note}</p>}
        </section>
        <div className="grid content-start gap-x-10 gap-y-9 sm:grid-cols-2">{s.sections.filter((x) => x.items.length).map((x) => <section key={x.title}><h2 className="mb-2 text-lg font-bold tracking-normal">{x.title}</h2><ul className="space-y-1.5 text-[0.98rem]">{x.items.slice(0, 8).map((i, k) => <li key={k} dir="auto">{i}</li>)}{x.items.length > 8 && <li className="text-slate">and {x.items.length - 8} more</li>}</ul></section>)}</div>
      </div>
      {!!empty.length && <Missing edit={edit} href="/studio">Nothing recorded yet for: {empty.join(", ")}. These headings stay hidden until they have content.</Missing>}
      {(!!s.pillars.length || !!s.criteria.length) && <section className="mt-14 border-t-4 border-navy pt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-4"><h2 className="t-chapter" dir="auto">{copy.beyondTitle}</h2><EditLink edit={edit} href={`/studio/pillar?year=${n}`} label="Manage themes" /></div><p className="t-lead mt-4" dir="auto">{copy.beyondSub}</p>
        <ul className="mt-10 grid gap-x-14 md:grid-cols-2">{s.pillars.map((p) => <li key={p.id} className="border-t border-line py-6"><h3 className="text-2xl" dir="auto">{p.title}</h3>{p.statement && <p className="mt-2 whitespace-pre-line" dir="auto">{p.statement}</p>}<Evidence items={p.evidence} />{!p.evidence.length && <Missing edit={edit} href={`/studio/pillar/${p.id}`} className="mt-3">Link evidence to this theme</Missing>}</li>)}</ul>
        <div className="mt-12 bg-mist p-7 sm:p-10"><h3 className="text-2xl">Official assessment criteria</h3>{s.criteria.length ? <ul className="mt-6 space-y-7">{s.criteria.map((c) => <li key={c.id}><h4 className="text-lg font-bold" dir="auto">{c.title}</h4>{c.definition && <p className="mt-1 whitespace-pre-line text-slate" dir="auto">{c.definition}</p>}{c.response && <p className="mt-2 whitespace-pre-line" dir="auto">{c.response}</p>}<Evidence items={c.evidence} />{c.source && <p className="mt-1 text-sm text-slate" dir="auto">Source: {c.source}</p>}</li>)}</ul> : <p className="mt-3" dir="auto">{copy.criteriaEmpty} {edit && <Link className="link no-print" href={`/studio/criterion?year=${n}`}>Add criteria</Link>}</p>}<p className="mt-6 text-[0.95rem] text-slate" dir="auto">{copy.ratingNote}</p></div>
      </section>}
      <p className="t-title mt-16 max-w-[24ch] font-display font-bold" dir="auto">{copy.closing}</p>
    </div>
  );
}
