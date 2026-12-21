import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Activity, ArrowLeft, CheckCircle2, Cpu, FlaskConical, GraduationCap, Info, Share2, ShoppingCart } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { formatOMR, getDevice, getDevices, pricingNotes } from "@/features/catalog/data";
import { ViewerLoader } from "@/components/viewer3d/viewer-loader";
import type { ViewerModel } from "@/components/viewer3d/types";
import { DeviceCard } from "@/components/equipment/device-card";
import { DeviceGallery } from "@/components/equipment/device-gallery";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const d = await getDevice(slug, locale);
  if (!d) return {};
  return {
    title: d.name,
    description: d.desc,
    alternates: { languages: { ar: `/ar/equipment/${slug}`, en: `/en/equipment/${slug}` } },
    openGraph: { title: d.name, description: d.desc, images: d.photo ? [d.photo.src] : [] },
  };
}

export default async function DevicePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const d = await getDevice(slug, locale);
  if (!d) notFound();
  const t = await getTranslations("Equipment");
  const tc = await getTranslations("Categories");
  const tr = await getTranslations("Request");
  const viewerModel: ViewerModel | null = d.model3d ? { type: "verified", ...d.model3d } : d.archetype ? { type: "illustrative", key: d.archetype } : null;
  const related = d.category ? (await getDevices(locale)).filter((x) => x.category === d.category && x.slug !== d.slug).slice(0, 4) : [];
  const conditionLabel = { unverified: t("conditionUnverified"), new: t("conditionNew"), used: t("conditionUsed") }[d.condition];

  const facts: { label: string; value: React.ReactNode; ltr?: boolean }[] = [
    { label: t("brand"), value: d.brand ?? t("notProvided"), ltr: !!d.brand },
    { label: t("model"), value: d.model ?? t("notProvided"), ltr: !!d.model },
    { label: t("category"), value: d.category ? tc(d.category) : t("notProvided") },
    { label: t("itemNo"), value: d.itemNos.join(" + "), ltr: true },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/equipment" className="inline-flex items-center gap-1.5 text-sm font-medium text-navy hover:text-navy">
        <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        {t("back")}
      </Link>

      <header className="ls-enter mt-4 max-w-4xl">
        {d.category && <p className="text-sm font-semibold text-navy">{tc(d.category)}</p>}
        <h1 className="mt-1 text-h2 font-bold tracking-tight text-navy">{d.name}</h1>
        <p className="mt-1 text-muted" lang={locale === "ar" ? "en" : "ar"} dir={locale === "ar" ? "ltr" : "rtl"}>{d.altName}</p>
        <Link href={`/request?device=${d.slug}`} className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#2D13EA] px-6 py-3 font-semibold text-white shadow-lg shadow-[#2D13EA]/30 transition hover:bg-[#2D13EA]">
          <ShoppingCart className="size-4" aria-hidden="true" />
          {tr("fromDevice")}
        </Link>
      </header>

      {/* Key facts */}
      <dl className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-card border border-line bg-surface p-4">
          <dt className="text-xs font-medium text-muted">{t("quantity")}</dt>
          <dd className="mt-1 text-2xl font-bold text-navy">{t("units", { count: d.quantity })}</dd>
        </div>
        <div className="rounded-card border border-line bg-surface p-4">
          <dt className="text-xs font-medium text-muted">{t("condition")}</dt>
          <dd className="mt-1 inline-flex items-center gap-2 text-lg font-semibold text-navy">
            <span className={`size-2.5 rounded-full ${d.condition === "unverified" ? "bg-amber-500" : "bg-teal"}`} />
            {conditionLabel}
          </dd>
        </div>
        <div className="rounded-card border border-line bg-surface p-4">
          <dt className="text-xs font-medium text-muted">{t("marketPrice")}</dt>
          <dd className="mt-1 text-2xl font-bold text-navy">
            {d.indicativeNewUnitPriceOMR != null ? (
              <>≈ {formatOMR(d.indicativeNewUnitPriceOMR)} <span className="text-base font-semibold">{t("currency")}</span> <span className="text-sm font-normal text-muted">/ {t("perUnit")}</span></>
            ) : t("notProvided")}
          </dd>
          <p className="mt-2 flex gap-1.5 text-xs text-muted"><Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />{t("marketPriceNote")}</p>
        </div>
      </dl>

      {/* Showcase: dark stage with title, features, real photo and the interactive 3D model */}
      <section className="mt-10 overflow-hidden rounded-[28px] bg-[radial-gradient(120%_80%_at_80%_0%,#16426e_0%,#2410C4_45%,#081626_100%)] p-5 text-white shadow-2xl shadow-navy/20 sm:p-8" aria-labelledby="explore-3d">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
          <div className="flex items-start gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl border border-white/20 bg-white/5"><Cpu className="size-7 text-[#FF7800]" aria-hidden="true" /></span>
            <div>
              <h2 id="explore-3d" className="text-2xl font-bold sm:text-3xl">{d.name}</h2>
              <p className="mt-1 max-w-xl text-sm text-white/70">{t("explore3dSub")}</p>
              <span className="mt-3 block h-1 w-24 rounded-full bg-[#2D13EA]" />
            </div>
          </div>
          {d.uses.length > 0 && (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:max-w-xl">
              {d.uses.slice(0, 3).map((u, i) => {
                const Icon = [GraduationCap, Activity, Share2][i % 3];
                return (
                  <li key={u} className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] p-3 text-center text-xs text-white/85">
                    <Icon className="size-6 text-[#FF7800]" aria-hidden="true" />
                    {u}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="mt-8 grid gap-5 2xl:grid-cols-[220px_minmax(0,1fr)]">
          {d.gallery.length > 0 && (
            <figure className="flex min-w-0 flex-col items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <DeviceGallery photos={d.gallery} alt={d.name} dark />
              <figcaption className="rounded-full border border-white/20 px-3 py-1 text-xs text-white/80">{t("photo")}</figcaption>
            </figure>
          )}
          {/* data-viewer3d lets the offline HTML copy start the same 3D viewer (scripts/viewer3d-static). */}
          <div className="min-w-0" data-viewer3d={JSON.stringify({ model: viewerModel, deviceName: d.name, fallbackImage: d.photo })}>
            <ViewerLoader model={viewerModel} deviceName={d.name} fallbackImage={d.photo} />
          </div>
        </div>
      </section>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-bold text-navy">{t("about")}</h2>
            <p className="mt-3 text-ink">{d.desc || t("notProvided")}</p>
          </section>
          {d.uses.length > 0 && (<section>
            <h2 className="flex items-center gap-2 text-xl font-bold text-navy"><FlaskConical className="size-5 text-navy" aria-hidden="true" />{t("uses")}</h2>
            <ul className="mt-3 space-y-2">
              {d.uses.map((u) => (
                <li key={u} className="flex gap-2 text-ink"><CheckCircle2 className="mt-1 size-4 shrink-0 text-navy" aria-hidden="true" />{u}</li>
              ))}
            </ul>
          </section>)}
          {d.benefits.length > 0 && (<section className="rounded-card bg-navy p-6 text-white">
            <h2 className="flex items-center gap-2 text-xl font-bold"><GraduationCap className="size-5 text-[#FF7800]" aria-hidden="true" />{t("benefits")}</h2>
            <ul className="mt-3 space-y-2">
              {d.benefits.map((b) => (
                <li key={b} className="flex gap-2 text-white/85"><CheckCircle2 className="mt-1 size-4 shrink-0 text-[#FF7800]" aria-hidden="true" />{b}</li>
              ))}
            </ul>
          </section>)}
        </div>
        <aside className="space-y-4">
          {d.specs.length > 0 && (
            <section className="rounded-card border border-line bg-surface">
              <h2 className="border-b border-line p-3 text-sm font-semibold text-navy">{t("specs")}</h2>
              <dl className="divide-y divide-line">
                {d.specs.map((sp, k) => (
                  <div key={k} className="flex justify-between gap-4 p-3 text-sm">
                    <dt className="text-muted">{sp.label}</dt>
                    <dd className="text-end font-medium text-navy">{sp.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          <dl className="divide-y divide-line rounded-card border border-line bg-surface">
            {facts.map((f) => (
              <div key={f.label} className="flex justify-between gap-4 p-3 text-sm">
                <dt className="text-muted">{f.label}</dt>
                <dd className="text-end font-medium text-navy" dir={f.ltr ? "ltr" : undefined}>{f.value}</dd>
              </div>
            ))}
          </dl>
          <details className="rounded-card border border-line bg-surface p-4 text-sm">
            <summary className="cursor-pointer font-semibold text-navy">{t("pricingNotesTitle")}</summary>
            <div className="mt-2 space-y-2 text-xs text-muted" dir="ltr" lang="en">
              {pricingNotes.map((n) => <p key={n}>{n}</p>)}
            </div>
          </details>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-4 text-xl font-bold text-navy">{t("related")}</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r) => <li key={r.slug}><DeviceCard device={r} /></li>)}
          </ul>
        </section>
      )}
    </div>
  );
}
