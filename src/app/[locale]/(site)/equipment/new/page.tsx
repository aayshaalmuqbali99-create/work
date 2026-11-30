import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Sparkles } from "lucide-react";
import { getDevices } from "@/features/catalog/data";
import { DeviceCard } from "@/components/equipment/device-card";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Equipment" });
  return { title: t("newTitle"), description: t("newIntro") };
}

/** Public page listing only devices that were not in the original inventory (shareable link). */
export default async function NewEquipmentPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Equipment");
  const devices = (await getDevices(locale)).filter((d) => d.itemNos.length === 0);
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="ls-enter mb-8">
        <p className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700"><Sparkles className="size-4" />{t("newBadge")}</p>
        <h1 className="mt-3 border-s-4 border-amber-500 ps-4 text-h2 font-bold tracking-tight text-navy">{t("newTitle")}</h1>
        <p className="mt-2 text-muted">{t("newIntro")} · {t("newCount", { n: devices.length })}</p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {devices.map((d) => <li key={d.slug}><DeviceCard device={d} /></li>)}
      </ul>
    </div>
  );
}
