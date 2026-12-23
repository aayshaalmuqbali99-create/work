import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Play } from "lucide-react";
import { AreaStrips } from "@/components/site/area-strips";
import { Equipment } from "@/components/site/behind";
import { Journal } from "@/components/site/journal";
import { KpiBoard } from "@/components/site/kpi-board";
import { GoalTracker, Roadmap } from "@/components/site/plans";
import { Chapter, EditLink, Missing } from "@/components/site/shell";
import { PairBars } from "@/components/ui/charts";
import { Counter, JourneyRail, Reveal } from "@/components/ui/motion";
import { cover, hrefOf } from "@/lib/present";
import { view } from "@/lib/content";
import { ofYear, totalWeight, weightedAchievement } from "@/lib/stats";
import { SECTIONS, num, rows, str, type Rec, type SectionKey } from "@/lib/types";

type Props = { params: Promise<{ year: string }> };
export async function generateMetadata({ params }: Props) { return { title: (await params).year }; }

export default async function YearPage({ params }: Props) {
  const n = Number((await params).year);
  const { years, records, copy, edit } = await view();
  const y = years.find((x) => x.year === n);
  if (!y) notFound();
  const of = (t: Rec["type"]) => ofYear(records, n, t);
  const byId = new Map(records.map((r) => [r.id, r]));
  const kpis = of("kpi"), areas = of("area"), skills = records.filter((r) => r.type === "skill"), gear = records.filter((r) => r.type === "equipment");
  const has: Record<SectionKey, boolean> = { kpis: !!kpis.length || !!y.data.kpiEmpty, areas: !!areas.length, behind: !!(skills.length || gear.length), objectives: true, roadmap: true, development: true, journal: true, summary: true };
  const on = y.data.sections.filter((s) => s.on && (edit || has[s.key]));
  const title: Record<SectionKey, string> = { kpis: copy.kpisTitle, areas: copy.areasTitle, behind: copy.behindTitle, objectives: copy.objectivesTitle, roadmap: copy.roadmapTitle, development: copy.developmentTitle, journal: copy.journalTitle, summary: copy.summaryTitle };
  const total = totalWeight(kpis), result = weightedAchievement(kpis);
  const studio = (t: string) => `/studio/${t}?year=${n}`;

  const body: Record<SectionKey, (c: string) => React.ReactNode> = {
    kpis: (c) => (
      <Chapter key="kpis" id="kpis" chapter={c} title={copy.kpisTitle} sub={copy.kpisSub} aside={<EditLink edit={edit} href={studio("kpi")} label="Manage KPIs" />}>
        {kpis.length ? <>
          {edit && total !== 100 && <Missing edit href={studio("kpi")} className="mb-8">KPI weights total {total}%. They must total exactly 100%.</Missing>}
          {result !== null && <Reveal className="mb-16 grid items-end gap-x-14 gap-y-6 md:grid-cols-[auto_1fr]"><Counter value={result} suffix="%" className="t-num text-[clamp(6rem,17vw,14rem)]" /><div className="max-w-[40ch] pb-2"><p className="font-display text-2xl font-bold">Weighted result across {kpis.length} official KPIs</p>{y.data.kpiNote && <p className="mt-2 text-slate" dir="auto">{y.data.kpiNote}</p>}</div></Reveal>}
          <KpiBoard year={n} kpis={kpis.map((k) => ({ id: k.id, title: k.title, weight: num(k.data, "weight"), achievement: num(k.data, "achievement"), source: str(k.data, "achievementSource"), indicators: rows(k.data, "indicators").map((i) => str(i, "title")).filter(Boolean), hidden: !k.visible }))} />
          {result !== null && <Reveal className="mt-20 grid gap-10 lg:grid-cols-[20rem_1fr]"><div><h3 className="t-title">How each KPI adds up</h3><p className="mt-4 text-slate">Each weight multiplied by its displayed achievement gives its share of the {result}% result.</p></div>
            <PairBars unit="%" a="Weight" b="Weighted result" caption={y.data.kpiNote || "Calculated from the recorded weights and achievements."} rows={kpis.map((k) => ({ name: k.title, a: num(k.data, "weight"), b: (num(k.data, "weight")! * num(k.data, "achievement")!) / 100 }))} /></Reveal>}
        </> : <div className="flex flex-wrap items-center gap-6 bg-mist p-8 sm:p-14"><span className="size-8 rotate-45 border-2 border-orange bg-white" /><p className="t-title max-w-[26ch] font-display font-bold" dir="auto">{y.data.kpiEmpty || "No KPIs recorded yet."}</p></div>}
      </Chapter>
    ),
    areas: (c) => (
      <Chapter key="areas" id="areas" chapter={c} title={copy.areasTitle} sub={copy.areasSub} aside={<EditLink edit={edit} href={studio("area")} label="Manage areas" />}>
        <AreaStrips year={n} areas={areas.map((a) => { const f = cover(a, byId); return { id: a.id, title: a.title, summary: str(a.data, "summary"), cover: f && `/api/files/${f.id}`, hidden: !a.visible }; })} />
        {!areas.length && <Missing edit={edit} href={studio("area")}>Add your first contribution area</Missing>}
      </Chapter>
    ),
    behind: (c) => (
      <Chapter key="behind" id="behind" chapter={c} title={copy.behindTitle} sub={copy.behindSub} aside={<EditLink edit={edit} href="/studio/equipment" label="Manage equipment" />}>
        <h3 className="t-title mb-8" dir="auto">{copy.equipmentTitle}</h3>
        {gear.length ? <Equipment edit={edit} items={gear} projects={Object.fromEntries(gear.map((g) => [g.id, g.links.map((l) => byId.get(l)).filter((r): r is Rec => !!r).map((r) => ({ title: r.title, href: hrefOf(r) }))]))} /> : <><p className="border border-dashed border-line px-6 py-14 text-center text-slate" dir="auto">{copy.equipmentEmpty}</p><Missing edit={edit} href="/studio/equipment" className="mt-3">Add your cameras, lenses and accessories</Missing></>}
        {!!skills.length && <><div className="mt-20 mb-6 flex items-baseline justify-between gap-6"><h3 className="t-title" dir="auto">{copy.skillsTitle}</h3><EditLink edit={edit} href="/studio/skill" label="Manage skills" /></div>
          <ul className="grid lg:grid-cols-2 lg:gap-x-16">{skills.map((s) => {
            const ev = s.links.map((l) => byId.get(l)).filter((r): r is Rec => !!r && r.type !== "development");
            return <li key={s.id} className="border-t border-line py-5"><p className="font-display text-xl font-bold" dir="auto">{s.title}</p>{str(s.data, "summary") && <p className="mt-1" dir="auto">{str(s.data, "summary")}</p>}<p className="mt-1 text-[0.95rem] text-slate">{ev.length ? <>Shown in {ev.map((r, i) => <span key={r.id}>{i > 0 && ", "}<Link href={hrefOf(r)} className="link font-medium">{r.title}</Link></span>)}</> : edit ? <Link className="link" href={`/studio/skill/${s.id}`}>Link evidence</Link> : null}</p></li>;
          })}</ul></>}
      </Chapter>
    ),
    objectives: (c) => {
      const o = of("objective");
      return <Chapter key="objectives" id="objectives" chapter={c} title={copy.objectivesTitle} sub={copy.objectivesSub} aside={<EditLink edit={edit} href={studio("objective")} label="Manage objectives" />}>{o.length ? <GoalTracker items={o} edit={edit} /> : <><p className="t-lead" dir="auto">{copy.objectivesEmpty}</p><Missing edit={edit} href={studio("objective")} className="mt-6">Set your first objective for {n}</Missing></>}</Chapter>;
    },
    roadmap: (c) => <Chapter key="roadmap" id="roadmap" chapter={c} title={copy.roadmapTitle} sub={copy.roadmapSub} aside={<EditLink edit={edit} href={studio("initiative")} label="Manage roadmap" />}><Roadmap year={n} items={of("initiative")} empty={copy.roadmapEmpty} edit={edit} /></Chapter>,
    development: (c) => {
      const d = of("development");
      return <Chapter key="development" id="development" chapter={c} title={copy.developmentTitle} sub={copy.developmentSub} aside={<EditLink edit={edit} href={studio("development")} label="Manage plan" />}>{d.length ? <GoalTracker items={d} edit={edit} /> : <><p className="t-lead" dir="auto">{copy.developmentEmpty}</p><Missing edit={edit} href={studio("development")} className="mt-6">Add a skill, course or certification</Missing></>}</Chapter>;
    },
    journal: (c) => <Chapter key="journal" id="journal" chapter={c} title={copy.journalTitle} sub={copy.journalSub} aside={<EditLink edit={edit} href={studio("journal")} label="Manage journal" />}><Journal year={n} entries={of("journal")} empty={copy.journalEmpty} edit={edit} /></Chapter>,
    summary: () => (
      <section key="summary" id="summary" className="bg-navy py-24 text-white sm:py-32"><div className="wrap flex flex-wrap items-end justify-between gap-10"><div><h2 className="t-chapter" dir="auto">{copy.summaryTitle}</h2><p className="mt-5 text-xl text-white/80" dir="auto">{copy.summarySub}</p></div><div className="flex flex-wrap gap-3"><Link href={`/y/${n}/summary`} className="btn-hot hover:bg-white hover:text-navy">Open {n} summary<ArrowRight size={18} /></Link><Link href={`/y/${n}/present`} className="btn-dark"><Play size={16} className="fill-current" />Present {n}</Link></div></div></section>
    ),
  };
  return (
    <>
      <JourneyRail stops={on.map((s) => ({ id: s.key, label: title[s.key] }))} />
      <section className="relative overflow-hidden">
        <div className="wrap flex min-h-[calc(100svh-4rem)] flex-col justify-between gap-14 py-14 lg:py-20">
          <div><h1><span aria-hidden className="t-num block text-[clamp(7rem,29vw,25rem)]" style={{ marginLeft: "-0.05em" }}>{n}</span><span className="t-title mt-6 block max-w-[22ch]" dir="auto">{y.data.title}</span></h1><p className="t-lead mt-3 max-w-[46ch]" dir="auto">{y.data.subtitle}</p>{y.data.intro && <p className="mt-5 max-w-[60ch] whitespace-pre-line" dir="auto">{y.data.intro}</p>}<div className="mt-3"><EditLink edit={edit} href={`/studio/years?year=${n}`} label={y.visible ? "Edit this year" : "Edit this year (hidden from managers)"} /></div></div>
          <nav aria-label={`${n} contents`}><ol className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">{on.map((s) => <li key={s.key}><a href={`#${s.key}`} className="group flex items-center justify-between border-t border-navy py-3.5 font-semibold hover:text-blue"><span dir="auto">{title[s.key]}</span><span className="size-2.5 rotate-45 bg-orange transition-transform duration-500 group-hover:rotate-[225deg]" /></a></li>)}</ol></nav>
        </div>
      </section>
      {on.map((s) => body[s.key](`Chapter ${on.filter((x) => x.key !== "summary").findIndex((x) => x.key === s.key) + 1}`))}
      {!on.length && <div className="wrap pb-20"><Missing edit={edit} href={`/studio/years?year=${n}`}>Choose which sections this year shows ({SECTIONS.length} available)</Missing></div>}
    </>
  );
}
