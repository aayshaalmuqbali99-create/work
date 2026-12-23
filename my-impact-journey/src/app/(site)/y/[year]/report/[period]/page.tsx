import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PrintButton } from "@/components/ui/print";
import { view } from "@/lib/content";
import { digest, kpiProgress, ofYear } from "@/lib/stats";
import { MONTHS, QUARTERS, str } from "@/lib/types";

/** Monthly (/report/march) and quarterly (/report/q1) summaries, compiled only from journal entries. */
export default async function Report({ params }: { params: Promise<{ year: string; period: string }> }) {
  const { year, period } = await params;
  const n = Number(year), q = QUARTERS.indexOf(period.toUpperCase()), m = MONTHS.findIndex((x) => x.toLowerCase() === period);
  const { years, records, copy } = await view();
  if (!years.some((y) => y.year === n) || (q < 0 && m < 0)) notFound();
  const months = q >= 0 ? MONTHS.slice(q * 3, q * 3 + 3) : [MONTHS[m]];
  const entries = ofYear(records, n, "journal").filter((e) => months.includes(str(e.data, "month"))).sort((a, b) => MONTHS.indexOf(str(a.data, "month")) - MONTHS.indexOf(str(b.data, "month")));
  const groups = digest(entries, q >= 0), kpis = kpiProgress(entries);
  const recorded = months.filter((x) => entries.some((e) => str(e.data, "month") === x));
  return (
    <div className="wrap max-w-5xl py-10">
      <div className="no-print mb-10 flex flex-wrap items-center justify-between gap-4"><Link href={`/y/${n}#journal`} className="inline-flex items-center gap-2 font-semibold hover:text-blue"><ArrowLeft size={18} />{n} journal</Link><PrintButton /></div>
      <header className="border-b-4 border-navy pb-6"><h1 className="t-chapter">{q >= 0 ? `${QUARTERS[q]} ${n}` : `${MONTHS[m]} ${n}`}</h1><p className="mt-3 text-lg" dir="auto">Performance summary, {copy.name}, {copy.department}</p></header>
      {!entries.length && <p className="t-lead py-12">Nothing has been recorded in the journal for this period yet.</p>}
      {!!entries.length && <p className="py-6 text-slate">Compiled from journal entries for {recorded.join(", ")}.{recorded.length < months.length && ` No entries for ${months.filter((x) => !recorded.includes(x)).join(", ")}.`}</p>}
      {!!kpis.length && <section className="mb-10"><h2 className="mb-3 text-2xl">KPI progress</h2><table className="w-full text-left"><tbody>{kpis.map((k) => <tr key={k.title} className="border-t border-line"><th className="py-2.5 pr-4 font-semibold" dir="auto">{k.title}</th><td className="py-2.5 pr-4 font-bold tabular-nums">{k.progress === null ? "" : `${k.progress}%`}</td><td className="py-2.5 text-slate" dir="auto">{k.note}{q >= 0 && ` (${k.month})`}</td></tr>)}</tbody></table></section>}
      {groups.map((g) => <section key={g.heading} className="mb-9"><h2 className="mb-3 text-2xl">{g.heading}</h2><ul className="space-y-2">{g.items.map((i, k) => <li key={k} className="flex gap-3" dir="auto"><span className="mt-[0.6em] size-2 shrink-0 rotate-45 bg-orange" /><span>{i.text}{i.month && <span className="text-slate"> ({i.month})</span>}</span></li>)}</ul></section>)}
    </div>
  );
}
