import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Block, DetailHead, FieldBlocks, FileBlocks, RelatedLinks } from "@/components/site/detail";
import { Missing } from "@/components/site/shell";
import { PairBars, ProgressChart } from "@/components/ui/charts";
import { Counter, ProgressLine } from "@/components/ui/motion";
import { view } from "@/lib/content";
import { related } from "@/lib/present";
import { ofYear } from "@/lib/stats";
import { fmtDate, num, rows, str } from "@/lib/types";

export default async function KpiPage({ params }: { params: Promise<{ year: string; id: string }> }) {
  const { year, id } = await params;
  const { records, edit } = await view();
  const k = records.find((r) => r.id === id && r.type === "kpi" && r.year === Number(year));
  if (!k) notFound();
  const all = ofYear(records, k.year!, "kpi"), i = all.indexOf(k), next = all[(i + 1) % all.length];
  const byId = new Map(records.map((r) => [r.id, r]));
  const ind = rows(k.data, "indicators");
  const verified = ind.filter((x) => x.verified === true && num(x, "target") !== null && num(x, "actual") !== null);
  const units = [...new Set(verified.map((v) => str(v, "unit")))]; // different units never share a scale
  const quarters = rows(k.data, "quarters");
  const points = quarters.filter((q) => num(q, "progress") !== null).map((q) => ({ name: str(q, "quarter"), value: num(q, "progress")! }));
  const facts = [["Target", str(k.data, "target")], ["Baseline", str(k.data, "baseline")], ["Measured by", str(k.data, "measurement")], ["Deadline", fmtDate(str(k.data, "deadline"))]].filter(([, v]) => v);
  const weight = num(k.data, "weight"), ach = num(k.data, "achievement"), progress = num(k.data, "progress");
  return (
    <article>
      <DetailHead back={`/y/${year}#kpis`} backLabel={`${year} KPIs`} title={k.title} meta={`KPI ${String(i + 1).padStart(2, "0")}`} r={k} edit={edit}>
        <div className="mt-14 flex flex-wrap items-end gap-x-20 gap-y-10">
          {ach !== null && <div><Counter value={ach} suffix="%" className="t-num block text-[clamp(5rem,13vw,10rem)]" /><p className="mt-4 font-semibold">Achievement</p>{str(k.data, "achievementSource") && <p className="max-w-[38ch] text-slate" dir="auto">{str(k.data, "achievementSource")}</p>}</div>}
          {weight !== null && <div><Counter value={weight} suffix="%" className="t-num block text-[clamp(3rem,6vw,5rem)] text-blue" /><p className="mt-4 font-semibold">Weight in {year}</p></div>}
        </div>
        {progress !== null && <div className="mt-12 max-w-xl"><p className="mb-2 font-semibold">Progress: {progress}%</p><ProgressLine value={progress} label="KPI progress" /></div>}
      </DetailHead>
      <div className="wrap pb-20">
        <FieldBlocks r={k} keys={["objective"]} edit={edit} />
        {!!facts.length && <Block title="Target and measurement"><dl className="grid gap-6 sm:grid-cols-2">{facts.map(([a, b]) => <div key={a}><dt className="text-sm font-semibold text-slate">{a}</dt><dd className="mt-1 text-lg" dir="auto">{b}</dd></div>)}</dl></Block>}
        {!!ind.length && <Block title="Performance indicators"><ul className="divide-y divide-line">{ind.map((x, n) => <li key={n} className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 py-3.5 first:pt-0"><span className="text-lg" dir="auto">{str(x, "title")}</span>{num(x, "actual") !== null && (edit || x.verified === true) && <span className="tabular-nums"><b>{num(x, "actual")}{str(x, "unit")}</b>{num(x, "target") !== null && <span className="text-slate"> of {num(x, "target")}{str(x, "unit")} target</span>}{x.verified !== true && <span className="text-slate"> (not verified, hidden from managers)</span>}</span>}</li>)}</ul></Block>}
        {units.map((u) => { const v = verified.filter((x) => str(x, "unit") === u); return <Block key={u} title="Target and actual"><PairBars unit={u && ` ${u}`.replace(" %", "%")} a="Target" b="Actual" caption="Verified figures only." rows={v.map((x) => ({ name: str(x, "title"), a: num(x, "target"), b: num(x, "actual") }))} /></Block>; })}
        {!verified.length && !!ind.length && <Missing edit={edit} href={`/studio/kpi/${k.id}`} className="my-6">The target-versus-actual chart appears once you add verified figures to the indicators</Missing>}
        {!!quarters.length && <Block title="Quarterly updates">{points.length > 1 && <ProgressChart label="Progress" points={points} />}<ol className="mt-4 space-y-5">{quarters.map((q, n) => <li key={n}><p className="font-display text-lg font-bold">{str(q, "quarter")}{num(q, "progress") !== null && `, ${num(q, "progress")}%`}</p><p className="max-w-[68ch] whitespace-pre-line" dir="auto">{str(q, "update")}</p></li>)}</ol></Block>}
        <FieldBlocks r={k} keys={["actual", "contribution", "responsibilities", "challenges", "actions", "value", "results", "feedback"]} edit={edit} />
        <RelatedLinks title="Related projects" items={related(k, byId, "project")} />
        <FileBlocks r={k} slots={["screenshot", "evidence", "email"]} edit={edit} />
        {next && next !== k && <div className="mt-10 border-t border-navy pt-8"><Link href={`/y/${year}/kpi/${next.id}`} className="group flex items-center justify-between gap-6"><span><span className="block text-slate">Next KPI</span><span className="t-title font-display font-bold group-hover:text-blue" dir="auto">{next.title}</span></span><ArrowRight size={32} className="shrink-0 transition-transform group-hover:translate-x-2" /></Link></div>}
      </div>
    </article>
  );
}
