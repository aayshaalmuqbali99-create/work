import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getMuseumPiece, getMuseumPieces } from "@/features/museum/data";
import { MuseumGallery } from "@/components/museum/museum-gallery";
import { MuseumVideo } from "@/components/museum/museum-video";
import { MuseumCard } from "@/components/museum/museum-card";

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

export default async function MuseumPiecePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const p = await getMuseumPiece(slug, locale);
  if (!p) notFound();
  const t = await getTranslations("Museum");
  const others = (await getMuseumPieces(locale)).filter((x) => x.slug !== p.slug);
  const related = [...others.filter((x) => x.hall === p.hall), ...others.filter((x) => x.hall !== p.hall)].slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label={t("breadcrumb")} className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
        <Link href="/museum" className="inline-flex items-center gap-1 font-medium text-navy hover:underline"><ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" />{t("title")}</Link>
        {p.hall && <><span aria-hidden="true">‹</span><span>{p.hall}</span></>}
        <span aria-hidden="true">‹</span><span className="text-ink">{p.title}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.25fr_1fr]">
        <MuseumGallery photos={p.photos} alt={p.title} />
        <div>
          {p.number && <p className="font-mono text-sm tracking-wide text-muted" dir="ltr">{p.number}</p>}
          <h1 className="mt-1 text-h2 font-bold leading-tight text-navy">{p.title}</h1>
          {p.subtitle && <p className="mt-1 text-muted" dir="auto">{p.subtitle}</p>}
          <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
            <span className="rounded-full bg-[#FFF0E4] px-3.5 py-1.5 text-[#B85600]">{t("displayOnlyChip")}</span>
            {p.hall && <span className="rounded-full bg-[#EEEBFF] px-3.5 py-1.5 text-[#2D13EA]">{p.hall}</span>}
            <span className="rounded-full bg-canvas px-3.5 py-1.5 text-muted">{t(`kind_${p.kind}`)}</span>
          </div>
          {p.summary && <p className="mt-5 text-lg leading-loose text-ink">{p.summary}</p>}
          {p.facts.length > 0 && (
            <dl className="mt-6 border-t-2 border-ink">
              {p.facts.map((f, i) => (
                <div key={i} className="flex justify-between gap-4 border-b border-line py-3 text-sm">
                  <dt className="text-muted">{f.label}</dt>
                  <dd className={`text-end font-semibold ${PENDING.test(f.value) ? "text-[#9A6A00]" : "text-ink"}`} dir="auto">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>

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

      {p.sections.map((s, i) => (
        <section key={i} className="mt-14 max-w-4xl">
          {s.title && <h2 className="mb-4 border-b-2 border-ink pb-2 text-2xl font-bold text-navy">{s.title}</h2>}
          <div className="space-y-4 leading-loose text-ink">{s.body.map((x, k) => <p key={k} className="whitespace-pre-line">{x}</p>)}</div>
        </section>
      ))}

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
