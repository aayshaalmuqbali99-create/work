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
  const halls = [...new Set(pieces.map((p) => p.hall || t("otherHall")))];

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
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {pieces.length === 0 && <p className="rounded-card border border-dashed border-line p-10 text-center text-muted">{t("empty")}</p>}
        {halls.map((h) => (
          <section key={h} aria-labelledby={`hall-${h}`}>
            <h2 id={`hall-${h}`} className="border-b-2 border-ink pb-2 text-2xl font-bold text-navy">{h}</h2>
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {pieces.filter((p) => (p.hall || t("otherHall")) === h).map((p) => <li key={p.slug}><MuseumCard p={p} /></li>)}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
