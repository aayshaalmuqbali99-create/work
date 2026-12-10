import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { requirePageUser } from "@/features/admin/queries";
import { MuseumForm } from "@/components/admin/museum-form";

export default async function NewMuseumItemPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requirePageUser();
  const t = await getTranslations("MuseumAdmin");
  const halls = (await db.museumItem.findMany({ where: { deletedAt: null }, select: { hallAr: true, hallEn: true }, distinct: ["hallAr", "hallEn"], orderBy: { sortOrder: "asc" } })).map((h) => ({ ar: h.hallAr, en: h.hallEn }));
  return (
    <div className="space-y-5">
      <Link href="/admin/museum" className="inline-flex items-center gap-1.5 text-sm font-medium text-navy"><ArrowLeft className="size-4 rtl:-scale-x-100" />{t("title")}</Link>
      <h1 className="text-2xl font-bold text-navy">{t("new")}</h1>
      <p className="rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted">{t("newHelp")}</p>
      <MuseumForm
        values={{
          id: null, titleAr: "", titleEn: "", subtitleAr: "", subtitleEn: "", number: "", slug: "", kind: "OBJECT", hallAr: "", hallEn: "",
          summaryAr: "", summaryEn: "", bodyAr: "", bodyEn: "", factsAr: [], factsEn: [], stepsTitleAr: "", stepsTitleEn: "", stepsAr: [], stepsEn: [],
          sections: [], references: [], videoCaptionAr: "", videoCaptionEn: "", sortOrder: 0,
        }}
        halls={halls}
      />
    </div>
  );
}
