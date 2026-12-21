import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, CalendarDays, ExternalLink, Factory, Gauge, Info, MapPin, Plug, Settings, Target, type LucideIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getMuseumPiece, getMuseumPieces } from "@/features/museum/data";
import { MuseumGallery } from "@/components/museum/museum-gallery";
import { MuseumVideo } from "@/components/museum/museum-video";
import { MuseumCard } from "@/components/museum/museum-card";
import { OldFilmScene } from "@/components/museum/old-film-scene";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = await getMuseumPiece(slug, locale);
  if (!p) return {};
  return {
    title: p.title,
    description: p.summary,
    alternates: { languages: { ar: `/ar/museum/${slug}`, en: `/en/museum/${slug}` } },
    openGraph: { title: p.title, description: p.summary, images: p.photos[0] ? [p.photos[0].src] : [] },
  };
}

/** Values that say the information is still missing are shown in amber, never hidden. */
const PENDING = /غير موثّق|غير موثق|غير معروف|يُضاف|تُضاف|تُقاس|not documented|unknown|to be (added|confirmed|measured)|pending/i;

/** An icon for each fact row, chosen from its label (poster style). */
const FACT_ICONS: [RegExp, LucideIcon][] = [
  [/حقبة|فترة|سنة|تاريخ|era|year|period|date/i, CalendarDays],
  [/الشركة|المصنّع|المصنع|الصانع|manufacturer|maker|brand/i, Factory],
  [/بلد|country|origin/i, MapPin],
  [/واجهة|منفذ|interface|port|connector/i, Plug],
  [/قياس|مدى|نطاق|measure|range/i, Gauge],
  [/طراز|الاسم|model|name/i, Settings],
];
const factIcon = (label: string) => FACT_ICONS.find(([re]) => re.test(label))?.[1] ?? Info;
const USE_SECTION = /استخدم|يُستخدم|يستخدم|تُستخدم|\bus(e|ed|ing)\b/i;

export default async function MuseumPiecePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const p = await getMuseumPiece(slug, locale);
  if (!p) notFound();
  const t = await getTranslations("Museum");
  const others = (await getMuseumPieces(locale)).filter((x) => x.slug !== p.slug);
  const scene = p.scenes[0];
  // Beside the usage scene: the "how it was used" section when there is one, else the first section.
  const useSection = scene ? (p.sections.find((x) => USE_SECTION.test(x.title)) ?? p.sections[0]) : undefined;
  const sections = p.sections.filter((x) => x !== useSection);
  const related = [...others.filter((x) => x.hall === p.hall), ...others.filter((x) => x.hall !== p.hall)].slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label={t("breadcrumb")} className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
        <Link href="/museum" className="inline-flex items-center gap-1 font-medium text-navy hover:underline"><ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" />{t("title")}</Link>
        {p.hall && <><span aria-hidden="true">‹</span><span>{p.hall}</span></>}
        <span aria-hidden="true">‹</span><span className="text-ink">{p.title}</span>
      </nav>

      <article className="relative mt-6 overflow-hidden rounded-[28px] bg-gradient-to-b from-white to-[#F7F7FA] p-5 shadow-[0_10px_40px_rgba(20,10,80,0.06)] sm:p-8 lg:p-10">
        <span className="absolute inset-x-0 top-0 h-2 bg-gradient-to-l from-[#FF7800] to-[#2D13EA]" aria-hidden="true" />
        <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
          <div className="min-w-0">
            <div className="rounded-[22px] bg-white p-2 shadow-[0_8px_30px_rgba(0,0,0,0.06)] sm:p-3">
              <MuseumGallery photos={p.photos} alt={p.title} />
            </div>
          </div>
          <div className="min-w-0">
            {p.number && <p className="font-mono text-sm tracking-wide text-muted" dir="ltr">{p.number}</p>}
            <h1 className="mt-1 text-h2 font-extrabold leading-tight text-[#2D13EA]">{p.title}</h1>
            {p.subtitle && <p className="mt-1 text-lg font-semibold text-[#3a3a8a]" dir="auto">{p.subtitle}</p>}
            <span className="mt-4 block h-[3px] rounded-full bg-gradient-to-l from-transparent to-[#FF7800]" aria-hidden="true" />
            <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
              <span className="rounded-full bg-[#FFF0E4] px-3.5 py-1.5 text-[#B85600]">{t("displayOnlyChip")}</span>
              {p.hall && <span className="rounded-full bg-[#EEEBFF] px-3.5 py-1.5 text-[#2D13EA]">{p.hall}</span>}
              <span className="rounded-full bg-canvas px-3.5 py-1.5 text-muted">{t(`kind_${p.kind}`)}</span>
            </div>
            {p.facts.length > 0 && (
              <dl className="mt-5 border-t border-line">
                {p.facts.map((f, i) => {
                  const Icon = factIcon(f.label);
                  return (
                    <div key={i} className="grid grid-cols-[2.5rem_minmax(0,0.9fr)_minmax(0,1.1fr)] items-center gap-3 border-b border-line py-2.5 text-sm">
                      <span className="grid size-10 place-items-center rounded-xl bg-[#FFF6EC] text-[#2D13EA]" aria-hidden="true"><Icon className="size-5" /></span>
                      <dt className="font-bold text-[#2D13EA]">{f.label}</dt>
                      <dd className={`font-semibold ${PENDING.test(f.value) ? "text-[#9A6A00]" : "text-ink"}`} dir="auto">{f.value}</dd>
                    </div>
                  );
                })}
              </dl>
            )}
            {p.summary && (
              <div className="mt-5 grid grid-cols-[2.5rem_1fr] gap-3 rounded-[20px] bg-[#FFF6EC] p-4 sm:p-5">
                <span className="grid size-10 place-items-center rounded-xl bg-white text-[#2D13EA]" aria-hidden="true"><Target className="size-5" /></span>
                <div>
                  <h2 className="text-lg font-bold text-[#2D13EA]">{t("overview")}</h2>
                  <p className="mt-1 leading-loose text-ink">{p.summary}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {scene && (
          <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_1.1fr]">
            <div className="min-w-0">
              <h2 className="text-2xl font-bold text-[#2D13EA]">{useSection?.title || t("sceneTitle")}</h2>
              <span className="mt-3 block h-0.5 w-2/3 bg-[#FF7800]" aria-hidden="true" />
              {useSection && <div className="mt-4 space-y-3 leading-loose text-ink">{useSection.body.map((x, k) => <p key={k} className="whitespace-pre-line">{x}</p>)}</div>}
            </div>
            <OldFilmScene scene={scene} />
          </div>
        )}
      </article>

      {p.video && (
        <section className="mt-14" aria-labelledby="video">
          <h2 id="video" className="mb-4 border-b-2 border-ink pb-2 text-2xl font-bold text-navy">{p.stepsTitle || t("video")}</h2>
          <MuseumVideo video={p.video} title={p.title} />
        </section>
      )}

      {p.steps.length > 0 && (
        <section className={p.video ? "mt-6" : "mt-14"} aria-labelledby={p.video ? undefined : "steps"}>
          {!p.video && <h2 id="steps" className="mb-4 border-b-2 border-ink pb-2 text-2xl font-bold text-navy">{p.stepsTitle || t("steps")}</h2>}
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {p.steps.map((s, i) => {
              const [head, ...rest] = s.split(/\s[—–-]\s|:\s/);
              return (
                <li key={i} className="rounded-2xl bg-canvas p-5">
                  <span className="grid size-10 place-items-center rounded-full bg-[#2D13EA] font-bold text-white">{(i + 1).toLocaleString(locale === "ar" ? "ar-OM" : "en")}</span>
                  {rest.length ? (<><h3 className="mt-3 font-bold text-navy">{head}</h3><p className="mt-1 text-sm leading-relaxed text-muted">{rest.join(" — ")}</p></>) : <p className="mt-3 text-sm leading-relaxed text-ink">{s}</p>}
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {p.body.length > 0 && (
        <section className="mt-14 max-w-4xl" aria-labelledby="about">
          <h2 id="about" className="mb-4 border-b-2 border-ink pb-2 text-2xl font-bold text-navy">{t("about")}</h2>
          <div className="space-y-4 text-lg leading-loose text-ink">{p.body.map((x, i) => <p key={i}>{x}</p>)}</div>
        </section>
      )}

      {sections.length > 0 && (
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {sections.map((s, i) => (
            <section key={i} className={`rounded-[22px] bg-white p-6 ${sections.length % 2 && i === sections.length - 1 ? "lg:col-span-2" : ""} shadow-[0_6px_24px_rgba(20,10,80,0.05)] sm:p-7`}>
              {s.title && <h2 className="mb-3 border-b-2 border-[#FF7800] pb-2 text-xl font-bold text-[#2D13EA]">{s.title}</h2>}
              <div className="space-y-3 leading-loose text-ink">{s.body.map((x, k) => <p key={k} className="whitespace-pre-line">{x}</p>)}</div>
            </section>
          ))}
        </div>
      )}

      {p.references.length > 0 && (
        <section className="mt-14 max-w-4xl" aria-labelledby="refs">
          <h2 id="refs" className="mb-3 text-lg font-bold text-navy">{t("references")}</h2>
          <ul className="space-y-1.5 text-sm text-muted">
            {p.references.map((r, i) => (
              <li key={i}>{r.url ? <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#2D13EA] hover:underline">{r.label}<ExternalLink className="size-3.5" aria-hidden="true" /></a> : r.label}</li>
            ))}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-16" aria-labelledby="related">
          <h2 id="related" className="mb-6 border-b-2 border-ink pb-2 text-2xl font-bold text-navy">{t("related")}</h2>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{related.map((x) => <li key={x.slug}><MuseumCard p={x} /></li>)}</ul>
        </section>
      )}
    </div>
  );
}
