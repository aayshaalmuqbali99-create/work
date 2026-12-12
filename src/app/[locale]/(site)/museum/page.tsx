import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Landmark } from "lucide-react";
import { getMuseumPieces } from "@/features/museum/data";
import { MuseumCard } from "@/components/museum/museum-card";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Museum" });
  return { title: t("title"), description: t("intro"), alternates: { languages: { ar: "/ar/museum", en: "/en/museum" } } };
}

export default async function MuseumPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Museum");
  const pieces = await getMuseumPieces(locale);
  const hallOf = (p: (typeof pieces)[number]) => p.hall || t("otherHall");
  const halls = [...new Set(pieces.map(hallOf))].map((name, i) => ({ name, id: `hall-${i + 1}`, items: pieces.filter((p) => hallOf(p) === name) }));

  return (
    <div>
      <section className="bg-[#121018] text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#FF7800]"><Landmark className="size-4" aria-hidden="true" />{t("kicker")}</p>
          <h1 className="mt-3 text-h2 font-bold tracking-tight">{t("title")}</h1>
          <p className="mt-3 max-w-2xl text-white/75">{t("intro")}</p>
          <p className="mt-5 inline-flex rounded-full border border-white/20 px-4 py-1.5 text-sm text-white/80">{t("displayOnly")}</p>
        </div>
      </section>
      {halls.length > 1 && (
        <nav aria-label={t("sectionsNav")} className="border-b border-line bg-white">
          <ul className="mx-auto flex max-w-7xl flex-wrap gap-2 px-4 py-3 sm:px-6 lg:px-8">
            {halls.map((h) => (
              <li key={h.id}>
                <a href={`#${h.id}`} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold text-ink transition hover:border-navy hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy">
                  {h.name}
                  <span className="rounded-full bg-navy/10 px-2 py-0.5 text-xs font-semibold text-navy">{h.items.length}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {pieces.length === 0 && <p className="rounded-card border border-dashed border-line p-10 text-center text-muted">{t("empty")}</p>}
        {halls.map((h) => (
          <section key={h.id} id={h.id} aria-labelledby={`${h.id}-title`} className="scroll-mt-24">
            <h2 id={`${h.id}-title`} className="flex items-baseline gap-3 border-b-2 border-ink pb-2 text-2xl font-bold text-navy">
              {h.name}
              <span className="text-sm font-medium text-muted">{t("piecesCount", { count: h.items.length })}</span>
            </h2>
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {h.items.map((p) => <li key={p.slug}><MuseumCard p={p} /></li>)}
            </ul>
          </section>
        ))}
        <aside className="flex flex-col items-start gap-4 rounded-[24px] border border-[#FFD9B8] bg-[#FFF3E8] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="text-xl font-bold text-ink">{t("shareTitle")}</h2>
            <p className="mt-1 text-muted">{t("shareText")}</p>
          </div>
          <Link href="/contribute" className="inline-flex min-h-12 shrink-0 items-center rounded-full bg-[#FF7800] px-6 font-bold text-white transition hover:bg-[#e86d00]">{t("shareCta")}</Link>
        </aside>
      </div>
    </div>
  );
}
