import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContributeForm } from "@/components/contribute/contribute-form";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Contribute" });
  return { title: t("pageTitle"), description: t("intro"), alternates: { canonical: `/${locale}/contribute`, languages: { ar: "/ar/contribute", en: "/en/contribute" } } };
}

export default async function ContributePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Contribute");
  const steps = [t("step1"), t("step2"), t("step3")];
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <header className="ls-enter mb-8">
        <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#FF7800]">
          <span aria-hidden="true" className="size-2 rotate-45 bg-[#FF7800]" />
          {t("kicker")}
        </p>
        <h1 className="mt-2 border-s-4 border-[#FF7800] ps-4 text-h2 font-bold tracking-tight text-navy">{t("pageTitle")}</h1>
        <p className="mt-3 text-muted">{t("intro")}</p>
        <ol className="mt-6 grid gap-3 sm:grid-cols-3">
          {steps.map((s, i) => (
            <li key={i} className="flex items-start gap-3 rounded-2xl bg-[#FFF3E8] p-4 text-sm text-ink">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#FF7800] text-sm font-bold text-white" dir="ltr">{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
      </header>
      <ContributeForm />
    </div>
  );
}
