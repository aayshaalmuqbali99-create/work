import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { requirePageUser } from "@/features/admin/queries";
import { roadmapHtml } from "@/features/roadmap/html";
import { RoadmapFrame } from "@/components/admin/roadmap-frame";

export default async function RoadmapPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const me = await requirePageUser();
  if (me.role !== "ADMIN") redirect({ href: "/admin", locale: await getLocale() });
  const t = await getTranslations("Admin");
  const html = roadmapHtml(locale === "en" ? "en" : "ar");
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-navy">{t("roadmapTitle")}</h1>
      <RoadmapFrame html={html} title={t("roadmapTitle")} download={t("roadmapDownload")} print={t("roadmapPrint")} />
    </div>
  );
}
