import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowLeft, Camera, Cpu, FileText, Lightbulb, MonitorPlay, QrCode } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getDevices, getStats } from "@/features/catalog/data";
import { getMuseumPieces } from "@/features/museum/data";
import type { SectionText } from "./types";

/** Preferred showcase pieces for each gateway; any other piece with a photo fills the remaining tiles. */
const DEVICE_PICKS = ["hewlett-packard-laboratory-oscilloscope", "rohde-schwarz-smt03-signal-generator", "huntron-tracker-2700", "metrix-ax-322-dual-dc-power-supply"];
const MUSEUM_PICKS = ["manual-telephone-switchboard", "green-push-button-telephone", "hp-3556a-psophometer", "card-payphone"];

function pickFour<T extends { slug: string }>(all: T[], prefer: string[], hasPhoto: (x: T) => boolean): T[] {
  const withPhoto = all.filter(hasPhoto);
  const first = prefer.map((s) => withPhoto.find((x) => x.slug === s)).filter((x): x is T => !!x);
  return [...first, ...withPhoto.filter((x) => !first.includes(x))].slice(0, 4);
}

/**
 * The four doors of the platform: assets (for sale or donation), the Omantel Museum (display only),
 * employee contributions, and the «إرث وطن» heritage screen proposed for Omantel retail outlets.
 */
export async function GatewaysSection({ text }: { text?: SectionText }) {
  const locale = await getLocale();
  const t = await getTranslations("Home");
  const [stats, devices, pieces] = await Promise.all([getStats(), getDevices(locale), getMuseumPieces(locale)]);
  const categories = Object.values(stats.byCategory).filter((n) => n > 0).length;
  const devicePhotos = pickFour(devices, DEVICE_PICKS, (d) => !!d.photo);
  const museumPhotos = pickFour(pieces, MUSEUM_PICKS, (p) => p.photos.length > 0);
  const halls = [...new Set(pieces.map((p) => p.hall).filter(Boolean))];
  const nums = [
    { v: stats.devices, l: t("gwDevices") },
    { v: stats.units, l: t("gwUnits") },
    { v: categories, l: t("gwCategories") },
  ];

  return (
    <section aria-labelledby="gateways-title" className="py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#FF7800]">
            <span aria-hidden="true" className="size-2 rotate-45 bg-[#FF7800]" />
            {t("gwKicker")}
          </p>
          <h2 id="gateways-title" className="mt-3 text-h2 font-bold tracking-tight text-ink">{text?.title || t("gwTitle")}</h2>
          <p className="mt-3 text-muted">{text?.subtitle || t("gwSubtitle")}</p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {/* Assets: for sale or donation */}
          <article className="flex flex-col rounded-[28px] bg-gradient-to-br from-[#3A20F5] via-[#2D13EA] to-[#2410C4] p-6 text-white shadow-2xl shadow-navy/20 sm:p-9">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-semibold">
              <span aria-hidden="true" className="size-2 rotate-45 bg-[#FF7800]" />
              {t("gwAssetsBadge")}
            </span>
            <h3 className="mt-5 text-3xl font-bold sm:text-4xl">{t("gwAssetsTitle")}</h3>
            <p className="mt-3 leading-relaxed text-white/85">{t("gwAssetsText")}</p>
            <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3">
              {nums.map((n) => (
                <div key={n.l} className="flex flex-col-reverse">
                  <dt className="text-sm text-white/70">{n.l}</dt>
                  <dd className="text-3xl font-bold">{n.v}</dd>
                </div>
              ))}
            </dl>
            {devicePhotos.length > 0 && (
              <ul className="mt-6 grid grid-cols-4 gap-2 sm:gap-3" aria-label={t("gwAssetsPhotos")}>
                {devicePhotos.map((d) => (
                  <li key={d.slug} className="relative aspect-square overflow-hidden rounded-2xl bg-white">
                    <Image src={d.photo!.src} alt={d.name} fill sizes="(min-width:1024px) 140px, 22vw" className="object-contain p-2" />
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-8">
              <Link href="/equipment" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#FF7800] px-6 font-bold text-white transition hover:bg-[#e86d00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                {t("gwAssetsCta")}
                <ArrowLeft className="size-4 ltr:-scale-x-100" aria-hidden="true" />
              </Link>
              <Link href="/request" className="text-sm text-white/80 underline-offset-4 hover:text-white hover:underline">{t("gwAssetsSecondary")}</Link>
            </div>
          </article>

          {/* Museum: display only */}
          <article className="flex flex-col rounded-[28px] bg-[#121018] p-6 text-white shadow-2xl shadow-black/20 sm:p-9">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#FF7800]/15 px-3 py-1 text-sm font-semibold text-[#FF9A3D]">
              <span aria-hidden="true" className="size-2 rotate-45 bg-[#FF7800]" />
              {t("gwMuseumBadge")}
            </span>
            <h3 className="mt-5 text-3xl font-bold sm:text-4xl">{t("gwMuseumTitle")}</h3>
            <p className="mt-3 leading-relaxed text-white/80">{t("gwMuseumText")}</p>
            {halls.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2" aria-label={t("gwMuseumHalls")}>
                {halls.map((h, i) => (
                  <li key={h}>
                    <Link href={`/museum#hall-${i + 1}`} className="inline-flex min-h-10 items-center rounded-full border border-white/25 px-4 text-sm text-white/90 transition hover:border-white hover:text-white">
                      {h}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {museumPhotos.length > 0 && (
              <ul className="mt-6 grid grid-cols-4 gap-2 sm:gap-3" aria-label={t("gwMuseumPhotos")}>
                {museumPhotos.map((p) => (
                  <li key={p.slug} className="relative aspect-square overflow-hidden rounded-2xl bg-white">
                    <Link href={`/museum/${p.slug}`} className="block size-full">
                      <Image src={p.photos[0].src} alt={p.title} fill sizes="(min-width:1024px) 140px, 22vw" className="object-cover transition duration-500 hover:scale-105" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-8">
              <Link href="/museum" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 font-bold text-ink transition hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                {t("gwMuseumCta")}
                <ArrowLeft className="size-4 ltr:-scale-x-100" aria-hidden="true" />
              </Link>
              <span className="text-sm text-white/70">{t("gwMuseumCount", { count: pieces.length })}</span>
            </div>
          </article>

          {/* Employees: share heritage material with the museum team */}
          <article className="relative flex flex-col overflow-hidden rounded-[28px] border border-[#FFD9B8] bg-[#FFF3E8] p-6 sm:p-9">
            <div aria-hidden="true" className="pointer-events-none absolute -end-16 -top-16 size-56 rounded-full bg-[#FF7800]/10" />
            <span className="relative inline-flex w-fit items-center gap-2 rounded-full bg-[#FF7800] px-3 py-1 text-sm font-semibold text-white">
              <span aria-hidden="true" className="size-2 rotate-45 bg-white" />
              {t("gwShareBadge")}
            </span>
            <h3 className="relative mt-5 text-3xl font-bold text-ink sm:text-4xl">{t("gwShareTitle")}</h3>
            <p className="relative mt-3 leading-relaxed text-muted">{t("gwShareText")}</p>
            <ul className="relative mt-6 grid grid-cols-2 gap-3" aria-label={t("gwShareKinds")}>
              {([
                [Camera, t("gwSharePhoto")],
                [Cpu, t("gwShareDevice")],
                [FileText, t("gwShareDocument")],
                [Lightbulb, t("gwShareInfo")],
              ] as const).map(([Icon, label]) => (
                <li key={label} className="flex items-center gap-3 rounded-2xl bg-white p-3 text-sm font-semibold text-ink shadow-sm sm:p-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#FF7800]/12 text-[#E06A00]"><Icon className="size-5" aria-hidden="true" /></span>
                  {label}
                </li>
              ))}
            </ul>
            <div className="relative mt-auto flex flex-wrap items-center justify-between gap-4 pt-8">
              <Link href="/contribute" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#FF7800] px-6 font-bold text-white transition hover:bg-[#e86d00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D13EA]">
                {t("gwShareCta")}
                <ArrowLeft className="size-4 ltr:-scale-x-100" aria-hidden="true" />
              </Link>
              <span className="text-sm text-muted">{t("gwShareNote")}</span>
            </div>
          </article>

          {/* Retail outlets: the «إرث وطن» heritage screen proposal */}
          <article className="relative flex flex-col overflow-hidden rounded-[28px] bg-gradient-to-br from-[#0d0b14] via-[#17123a] to-[#2410C4] p-6 text-white shadow-2xl shadow-navy/20 sm:p-9">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-semibold">
              <span aria-hidden="true" className="size-2 rotate-45 bg-[#FF7800]" />
              {t("gwOutletBadge")}
            </span>
            <h3 className="mt-5 text-3xl font-bold sm:text-4xl">{t("gwOutletTitle")}</h3>
            <p className="mt-3 leading-relaxed text-white/80">{t("gwOutletText")}</p>

            {/* A small TV showing what customers would see while they wait */}
            <Link href="/heritage-screen" aria-label={t("gwOutletCta")} className="group mt-6 block">
              <div className="rounded-2xl border-4 border-[#26222f] bg-[#0d0b14] p-1 shadow-xl shadow-black/40">
                <div className="relative aspect-video overflow-hidden rounded-lg bg-[#0d0b14]">
                  {museumPhotos[0] && (
                    <Image src={museumPhotos[0].photos[0].src} alt="" fill sizes="(min-width:1024px) 300px, 50vw" className="object-contain p-2 ps-[48%] transition duration-700 group-hover:scale-105" />
                  )}
                  <div className="absolute inset-y-0 start-0 flex w-[52%] flex-col justify-center gap-1 from-[#0d0b14] via-[#0d0b14]/95 to-transparent ps-4 pe-2 ltr:bg-gradient-to-r rtl:bg-gradient-to-l">
                    <span className="text-[10px] font-semibold text-[#FF9A3D] sm:text-xs">{t("gwOutletScreenKicker")}</span>
                    <span className="text-lg font-bold leading-tight sm:text-2xl">{museumPhotos[0]?.title ?? t("gwOutletTitle")}</span>
                    <span className="mt-1 inline-flex items-center gap-1 text-[10px] text-white/60 sm:text-xs"><QrCode className="size-3.5" aria-hidden="true" />{t("gwOutletScan")}</span>
                  </div>
                  <span className="absolute inset-0 grid place-items-center bg-black/0 opacity-0 transition group-hover:bg-black/40 group-hover:opacity-100">
                    <MonitorPlay className="size-10" aria-hidden="true" />
                  </span>
                  <div aria-hidden="true" className="absolute inset-x-3 bottom-2 flex gap-1">
                    <span className="h-0.5 flex-1 rounded bg-[#FF7800]" />
                    <span className="h-0.5 flex-[3] rounded bg-white/20" />
                  </div>
                </div>
              </div>
              <div aria-hidden="true" className="mx-auto h-3 w-24 rounded-b-lg bg-[#26222f]" />
            </Link>

            <ul className="mt-5 flex flex-wrap gap-2" aria-label={t("gwOutletAims")}>
              {[t("gwOutletAim1"), t("gwOutletAim2"), t("gwOutletAim3")].map((a) => (
                <li key={a} className="rounded-full border border-white/25 px-3 py-1.5 text-sm text-white/90">{a}</li>
              ))}
            </ul>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-8">
              <Link href="/heritage-screen" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 font-bold text-ink transition hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                <MonitorPlay className="size-5" aria-hidden="true" />
                {t("gwOutletCta")}
              </Link>
              <span className="text-sm text-white/70">{t("gwOutletNote")}</span>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
