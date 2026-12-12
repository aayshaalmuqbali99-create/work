import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Landmark, MessagesSquare, UploadCloud } from "lucide-react";
import { ContributeForm } from "@/components/contribute/contribute-form";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Contribute" });
  return { title: t("pageTitle"), description: t("intro"), alternates: { canonical: `/${locale}/contribute`, languages: { ar: "/ar/contribute", en: "/en/contribute" } } };
}

/** Pieces already in the museum, shown as a collage in the banner. */
const COLLAGE = [
  { src: "/museum/ministry-building.jpg", w: 1800, h: 1200, cls: "start-0 top-6 w-[58%] -rotate-6 ls-float-slow" },
  { src: "/museum/green-phone-top.jpg", w: 1800, h: 1800, cls: "end-0 top-0 w-[44%] rotate-6 ls-float" },
  { src: "/museum/switchboard-front.jpg", w: 1800, h: 1800, cls: "bottom-0 start-[24%] w-[46%] rotate-2 ls-float-slow [animation-delay:-4s]" },
];

export default async function ContributePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Contribute");
  const steps = [
    { icon: UploadCloud, text: t("step1") },
    { icon: MessagesSquare, text: t("step2") },
    { icon: Landmark, text: t("step3") },
  ];
  return (
    <div>
      <section className="relative overflow-hidden bg-[#121018] text-white">
        <div aria-hidden="true" className="ls-hero-grid absolute inset-0 opacity-50" />
        <div aria-hidden="true" className="absolute -top-48 start-1/3 size-[560px] rounded-full bg-[#FF7800]/25 blur-[130px]" />
        <div aria-hidden="true" className="absolute -bottom-56 -start-24 size-[480px] rounded-full bg-[#2D13EA]/45 blur-[130px]" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 pb-32 pt-12 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:px-8 lg:pb-44 lg:pt-20">
          <div className="ls-enter">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-semibold ring-1 ring-white/15 backdrop-blur">
              <span className="relative flex size-2.5">
                <span aria-hidden="true" className="absolute inline-flex size-full animate-ping rounded-full bg-[#FF7800] opacity-75 motion-reduce:hidden" />
                <span className="relative inline-flex size-2.5 rounded-full bg-[#FF7800]" />
              </span>
              {t("kicker")}
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl">
              {t("heroTitleA")} <span className="bg-gradient-to-l from-[#FF7800] to-[#FFB15C] bg-clip-text text-transparent">{t("heroTitleB")}</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/75">{t("intro")}</p>
            <ol className="mt-9 grid gap-3 sm:grid-cols-3">
              {steps.map(({ icon: Icon, text }, i) => (
                <li key={i} className="flex items-center gap-3 rounded-2xl bg-white/[0.06] p-3.5 ring-1 ring-white/10 backdrop-blur">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#FF7800] text-white"><Icon className="size-5" aria-hidden="true" /></span>
                  <span className="text-sm leading-snug text-white/85">{text}</span>
                </li>
              ))}
            </ol>
          </div>

          <div aria-hidden="true" className="relative mx-auto hidden aspect-[5/4] w-full max-w-lg sm:block">
            {COLLAGE.map((c) => (
              <div key={c.src} className={`absolute overflow-hidden rounded-3xl bg-white p-2 shadow-2xl shadow-black/40 ${c.cls}`}>
                <Image src={c.src} alt="" width={c.w} height={c.h} sizes="280px" className="aspect-[4/3] w-full rounded-2xl object-cover" priority />
              </div>
            ))}
            <span className="ls-float absolute -bottom-4 end-4 inline-flex items-center gap-2 rounded-full bg-[#FF7800] px-4 py-2 text-sm font-bold text-white shadow-xl shadow-[#FF7800]/40 [animation-delay:-2s]">
              <Landmark className="size-4" />{t("heroBadge")}
            </span>
          </div>
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-20 max-w-7xl px-4 pb-20 sm:px-6 lg:-mt-28 lg:px-8">
        <ContributeForm />
      </div>
    </div>
  );
}
