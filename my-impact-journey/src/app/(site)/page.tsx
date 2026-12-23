import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { HeroArt } from "@/components/site/hero-art";
import { Missing } from "@/components/site/shell";
import { YearPicker } from "@/components/site/year-picker";
import { Reveal } from "@/components/ui/motion";
import { view } from "@/lib/content";
import { count } from "@/lib/stats";
import { keepName } from "@/lib/types";

export default async function Home() {
  const { copy, years, records, edit, brand } = await view();
  const first = years[0]?.year;
  const cards = years.map((y) => ({
    year: y.year, visible: y.visible, title: y.data.homeLabel || y.data.title, subtitle: y.data.subtitle, note: y.data.kpiNote, empty: y.data.kpiEmpty,
    highlights: y.data.highlights.map((h) => ({ ...h, value: h.source === "manual" ? h.value : count(records, y.year, h.source) })).filter((h) => h.value > 0),
  }));
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="wrap grid min-h-[calc(100svh-4rem)] items-center gap-6 py-12 lg:grid-cols-[1.25fr_1fr]">
          <div className="relative z-10">
            <p className="mb-6 text-lg font-semibold text-slate" dir="auto">{copy.department}</p>
            <h1 className="t-hero max-w-[10ch]" dir="auto">{keepName(copy.name)}</h1>
            <p className="mt-8 font-display text-xl font-bold sm:text-2xl" dir="auto">{copy.role}</p>
            <p className="t-lead mt-3 max-w-[38ch]" dir="auto">{copy.statement}</p>
            {first && <div className="mt-10 flex flex-wrap gap-3"><Link href="#years" className="btn-main">{copy.btnExplore}<ArrowRight size={18} /></Link><Link href={`/y/${first}/present`} className="btn-hot"><Play size={16} className="fill-current" />{copy.btnPresent}</Link></div>}
          </div>
          <div className="relative mx-auto aspect-[600/640] w-full max-w-[21rem] sm:max-w-md lg:max-w-none"><HeroArt name={copy.name} portrait={brand.portrait && `/api/brand/portrait?v=${brand.portrait.slice(0, 8)}`} /></div>
        </div>
      </section>
      <section id="years" className="border-t border-line py-20 sm:py-28">
        <div className="wrap">
          <h2 className="t-title mb-12">{copy.homeYears}</h2>
          <YearPicker years={cards} explore="Open" edit={edit} />
          {!years.length && <Missing edit={edit} href="/studio/years">Add your first year to begin</Missing>}
          {!years.length && !edit && <p className="t-lead">Nothing has been shared with you yet.</p>}
        </div>
      </section>
      <section className="bg-mist py-28 sm:py-40"><div className="wrap"><Reveal><p className="t-chapter max-w-[17ch] font-display font-extrabold tracking-tight" dir="auto" style={{ lineHeight: 1.04 }}>{copy.closing}</p></Reveal></div></section>
    </>
  );
}
