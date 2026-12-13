import type { Metadata } from "next";
import { Download, ShoppingCart } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EquipmentBrowser } from "@/components/equipment/equipment-browser";
import { categoryKeys, getDevices, getStats } from "@/features/catalog/data";
import type { CategoryKey } from "@/features/catalog/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Equipment" });
  return { title: t("title"), description: t("subtitle"), alternates: { languages: { ar: "/ar/equipment", en: "/en/equipment" } } };
}

export const dynamic = "force-dynamic";

export default async function EquipmentPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("Equipment");
  const stats = await getStats();
  const categories = categoryKeys.map((key) => ({ key, count: stats.byCategory[key] })).filter((c) => c.count > 0);
  const initialCategory = categoryKeys.includes(sp.category as CategoryKey) ? (sp.category as CategoryKey) : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4 ls-enter">
        <div>
          <h1 className="text-h2 font-bold tracking-tight text-navy">{t("title")}</h1>
          <p className="mt-2 text-muted">{t("subtitle")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a href="/api/export" download className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-medium text-navy shadow-sm hover:border-teal">
            <Download className="size-4" aria-hidden="true" />
            {t("downloadExcel")}
          </a>
          <Link href="/request" className="inline-flex items-center gap-2 rounded-xl bg-[#FF7800] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#e86d00]">
            <ShoppingCart className="size-4" aria-hidden="true" />
            {t("requestCta")}
          </Link>
        </div>
      </header>
      <EquipmentBrowser devices={await getDevices(locale)} categories={categories} initialCategory={initialCategory} initialQuery={sp.q ?? ""} />
    </div>
  );
}
