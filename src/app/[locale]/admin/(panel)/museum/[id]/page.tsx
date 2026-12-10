import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { requirePageUser } from "@/features/admin/queries";
import type { MuseumReference, MuseumSection } from "@/features/museum/schema";
import { MuseumForm } from "@/components/admin/museum-form";
import { MuseumPhotos, MuseumVideo } from "@/components/admin/museum-media";
import { DeleteMuseumItem, MuseumStatusControls } from "@/components/admin/museum-controls";
import { Card, StatusBadge } from "@/components/admin/ui";

export default async function EditMuseumItemPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const me = await requirePageUser();
  const it = await db.museumItem.findFirst({ where: { id, deletedAt: null }, include: { images: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] } } });
  if (!it) notFound();
  const t = await getTranslations("MuseumAdmin");
  const halls = (await db.museumItem.findMany({ where: { deletedAt: null }, select: { hallAr: true, hallEn: true }, distinct: ["hallAr", "hallEn"], orderBy: { sortOrder: "asc" } })).map((h) => ({ ar: h.hallAr, en: h.hallEn }));
  const ta = await getTranslations("Admin");
  const title = locale === "ar" ? it.titleAr || it.titleEn : it.titleEn || it.titleAr;

  return (
    <div className="space-y-5">
      <Link href="/admin/museum" className="inline-flex items-center gap-1.5 text-sm font-medium text-navy"><ArrowLeft className="size-4 rtl:-scale-x-100" />{t("title")}</Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy">{title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
            <StatusBadge status={it.status} label={ta(`status_${it.status}`)} />
            {it.number && <span className="font-mono" dir="ltr">{it.number}</span>}
          </div>
        </div>
        {it.status === "PUBLISHED" && (
          <Link href={`/museum/${it.slug}`} target="_blank" className="inline-flex items-center gap-1.5 text-sm font-medium text-navy hover:underline"><ExternalLink className="size-4" />{t("openPublic")}</Link>
        )}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
        <MuseumForm
          values={{
            id: it.id, titleAr: it.titleAr, titleEn: it.titleEn, subtitleAr: it.subtitleAr, subtitleEn: it.subtitleEn, number: it.number, slug: it.slug,
            kind: it.kind, hallAr: it.hallAr, hallEn: it.hallEn, summaryAr: it.summaryAr, summaryEn: it.summaryEn, bodyAr: it.bodyAr, bodyEn: it.bodyEn,
            factsAr: it.factsAr, factsEn: it.factsEn, stepsTitleAr: it.stepsTitleAr, stepsTitleEn: it.stepsTitleEn, stepsAr: it.stepsAr, stepsEn: it.stepsEn,
            sections: (it.sections as unknown as MuseumSection[]) ?? [], references: (it.references as unknown as MuseumReference[]) ?? [],
            videoCaptionAr: it.videoCaptionAr, videoCaptionEn: it.videoCaptionEn, sortOrder: it.sortOrder,
          }}
          halls={halls}
        />
        <div className="space-y-5">
          <Card title={t("secStatus")}>
            <MuseumStatusControls id={it.id} status={it.status} />
            {it.status !== "PUBLISHED" && <p className="mt-3 text-xs text-muted">{t("publishNeeds")}</p>}
          </Card>
          <Card title={t("secPhotos")}>
            <MuseumPhotos id={it.id} photos={it.images.map((p) => ({ id: p.id, url: p.url, width: p.width, height: p.height, captionAr: p.captionAr, captionEn: p.captionEn }))} />
          </Card>
          <Card title={t("secVideo")}>
            <MuseumVideo id={it.id} videoUrl={it.videoUrl} />
          </Card>
          {me.role === "ADMIN" && (
            <Card title={t("delete")}>
              <DeleteMuseumItem id={it.id} name={title} />
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
