import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, Heart, Landmark, MonitorPlay, QrCode, RefreshCw, Smile, Store, Tv, Languages } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/home/reveal";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Outlets" });
  return { title: t("metaTitle"), description: t("lead"), alternates: { canonical: `/${locale}/outlets`, languages: { ar: "/ar/outlets", en: "/en/outlets" } } };
}

/** The «إرث وطن» retail-outlet proposal: what it is, its aims, how the screen works, and the pilot. */
export default async function OutletsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Outlets");
  const aims = [
    { icon: Heart, title: t("aim1Title"), text: t("aim1Text") },
    { icon: Landmark, title: t("aim2Title"), text: t("aim2Text") },
    { icon: Smile, title: t("aim3Title"), text: t("aim3Text") },
  ];
  const steps = [
    { icon: Tv, text: t("how1") },
    { icon: Languages, text: t("how2") },
    { icon: QrCode, text: t("how3") },
    { icon: RefreshCw, text: t("how4") },
  ];

  return (
    <>
      <section className="relative isolate overflow-hidden bg-[#0d0b14] text-white">
        <div aria-hidden="true" className="absolute -top-40 end-1/4 -z-10 size-[460px] rounded-full bg-[#2D13EA]/35 blur-[120px]" />
        <div aria-hidden="true" className="absolute -bottom-40 start-0 -z-10 size-[380px] rounded-full bg-[#FF7800]/15 blur-[120px]" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.3fr] lg:px-8 lg:py-20">
          <div className="ls-enter">
            <p className="inline-flex items-center gap-2 rounded-full border border-dashed border-[#FF7800]/70 bg-[#FF7800]/10 px-3.5 py-1.5 text-sm font-semibold text-[#FF9A3D]">
              <Store className="size-4" aria-hidden="true" />
              {t("badge")}
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">{t("title")}</h1>
            <p className="mt-5 text-lg leading-relaxed text-white/80">{t("lead")}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/heritage-screen" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#FF7800] px-6 font-bold text-white transition hover:bg-[#e86d00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                <MonitorPlay className="size-5" aria-hidden="true" />
                {t("watch")}
              </Link>
              <Link href="/museum" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/30 px-6 font-semibold text-white transition hover:border-white">
                {t("museum")}
                <ArrowLeft className="size-4 ltr:-scale-x-100" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <figure className="ls-enter ls-enter-delay">
            <Image
              src="/heritage/outlet-concept.jpg"
              alt={t("conceptAlt")}
              width={1672}
              height={941}
              priority
              sizes="(min-width:1024px) 720px, 100vw"
              className="h-auto w-full rounded-[28px] border border-white/10 shadow-2xl shadow-black/50"
            />
            <figcaption className="mt-3 text-sm text-white/60">{t("conceptCaption")}</figcaption>
          </figure>
        </div>
      </section>

      <section aria-labelledby="proposal-video-title" className="bg-[#0d0b14] pb-14 text-white sm:pb-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center">
            <h2 id="proposal-video-title" className="text-2xl font-bold sm:text-3xl">{t("proposalVideoTitle")}</h2>
            <p className="mt-2 text-white/70">{t("proposalVideoText")}</p>
          </Reveal>
          <Reveal className="mt-8">
            <video
              className="aspect-video w-full rounded-[22px] bg-black shadow-2xl shadow-black/60 ring-1 ring-white/10"
              src="/heritage/proposal-video.mp4"
              poster="/heritage/proposal-video-poster.jpg"
              controls
              playsInline
              preload="metadata"
              aria-label={t("proposalVideoTitle")}
            />
          </Reveal>

          <div className="mt-14 grid items-center gap-8 lg:grid-cols-[1fr_1.4fr]">
            <Reveal>
              <h3 id="video-title" className="text-xl font-bold sm:text-2xl">{t("videoTitle")}</h3>
              <p className="mt-2 leading-relaxed text-white/70">{t("videoText")}</p>
              <Link href="/heritage-screen" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-white/30 px-5 text-sm font-semibold text-white transition hover:border-white">
                <MonitorPlay className="size-4" aria-hidden="true" />
                {t("watch")}
              </Link>
            </Reveal>
            <Reveal>
              <div className="rounded-[18px] border-[5px] border-[#26222f] bg-black shadow-2xl shadow-black/60">
                <video
                  className="aspect-video w-full rounded-xl bg-black"
                  src="/heritage/screen-demo.mp4"
                  poster="/heritage/screen-demo-poster.jpg"
                  controls
                  muted
                  playsInline
                  preload="metadata"
                  aria-labelledby="video-title"
                />
              </div>
              <div aria-hidden="true" className="mx-auto h-3 w-24 rounded-b-lg bg-[#26222f]" />
            </Reveal>
          </div>
        </div>
      </section>

      <section aria-labelledby="aims-title" className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center">
            <h2 id="aims-title" className="text-h2 font-bold tracking-tight text-navy">{t("aimsTitle")}</h2>
          </Reveal>
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {aims.map(({ icon: Icon, title, text }, i) => (
              <li key={title}>
                <Reveal delay={i * 0.1} className="h-full">
                  <article className="h-full rounded-[24px] border border-line bg-surface p-7 shadow-sm">
                    <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-[#2D13EA] to-[#FF7800] text-white shadow-md">
                      <Icon className="size-6" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 text-xl font-bold text-navy">{title}</h3>
                    <p className="mt-2 leading-relaxed text-muted">{text}</p>
                  </article>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="how-title" className="bg-canvas py-14 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center">
            <h2 id="how-title" className="text-h2 font-bold tracking-tight text-navy">{t("howTitle")}</h2>
          </Reveal>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2">
            {steps.map(({ icon: Icon, text }, i) => (
              <li key={text}>
                <Reveal delay={i * 0.08} className="h-full">
                  <div className="flex h-full items-start gap-4 rounded-2xl bg-surface p-5 shadow-sm">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#EEEBFF] text-[#2D13EA]">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <p className="flex gap-3 leading-relaxed text-ink">
                      <span className="shrink-0 font-mono font-bold text-[#FF7800]" dir="ltr">0{i + 1}</span>
                      <span>{text}</span>
                    </p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-14 sm:py-16">
        <Reveal className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="flex flex-col items-center gap-4 rounded-[28px] bg-gradient-to-br from-[#2D13EA] to-[#2410C4] p-8 text-center text-white shadow-xl sm:p-10">
            <Store className="size-10 text-[#FF9A3D]" aria-hidden="true" />
            <h2 className="text-2xl font-bold">{t("pilotTitle")}</h2>
            <p className="max-w-2xl leading-relaxed text-white/85">{t("pilotText")}</p>
            <Link href="/heritage-screen" className="mt-2 inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 font-bold text-navy transition hover:bg-[#EEEBFF]">
              <MonitorPlay className="size-5" aria-hidden="true" />
              {t("watch")}
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
