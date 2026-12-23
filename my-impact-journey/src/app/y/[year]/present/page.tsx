import { notFound } from "next/navigation";
import { Deck } from "@/components/present/deck";
import { BrandFont, Logo } from "@/components/site/shell";
import { ViewerProvider } from "@/components/ui/viewer";
import { approvedView } from "@/lib/content";
import { buildSlides } from "@/lib/slides";
import { count, weightedAchievement, ofYear } from "@/lib/stats";

export async function generateMetadata({ params }: { params: Promise<{ year: string }> }) { return { title: `${(await params).year} presentation` }; }

export default async function Present({ params }: { params: Promise<{ year: string }> }) {
  const n = Number((await params).year);
  const { years, records, copy, brand } = await approvedView();
  const i = years.findIndex((y) => y.year === n), y = years[i], next = years[i + 1];
  if (!y) notFound();
  const highlights = y.data.highlights.map((h) => ({ ...h, value: h.source === "manual" ? h.value : count(records, n, h.source) })).filter((h) => h.value > 0);
  const relevant = records.filter((r) => r.year === n || r.year === null || r.links.some((l) => records.find((x) => x.id === l)?.year === n));
  return (
    <ViewerProvider>
      <BrandFont brand={brand} />
      <Deck year={y} next={next} records={relevant} copy={copy} highlights={highlights} result={weightedAchievement(ofYear(records, n, "kpi"))} slides={buildSlides(y, next, records, copy, highlights.length)}
        portrait={brand.portrait && `/api/brand/portrait?v=${brand.portrait.slice(0, 8)}`} logo={<Logo brand={brand} className="h-[clamp(1.1rem,2.6vh,1.8rem)]" />} logoWhite={<Logo brand={brand} white className="h-[clamp(1.1rem,2.6vh,1.8rem)]" />} />
    </ViewerProvider>
  );
}
