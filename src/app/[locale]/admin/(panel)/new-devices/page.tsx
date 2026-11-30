import Image from "next/image";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { Box, ExternalLink, ImageOff, Pencil } from "lucide-react";
import { Link, redirect } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { requirePageUser } from "@/features/admin/queries";
import { archetypes } from "@/components/viewer3d/archetypes";
import { Card, StatusBadge } from "@/components/admin/ui";

/** Admin-only overview of devices added outside the workbook or updated with real photos. */
export default async function NewDevicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const me = await requirePageUser();
  if (me.role !== "ADMIN") redirect({ href: "/admin", locale: await getLocale() });
  const t = await getTranslations("Admin");
  const include = { images: { orderBy: { sortOrder: "asc" as const } } };
  const [added, updated] = await Promise.all([
    db.device.findMany({ where: { deletedAt: null, sourceItemNos: { isEmpty: true } }, include, orderBy: { createdAt: "desc" } }),
    db.device.findMany({ where: { deletedAt: null, NOT: { sourceItemNos: { isEmpty: true } }, images: { some: { url: { startsWith: "/devices/" } } } }, include, orderBy: { updatedAt: "desc" } }),
  ]);
  const fmt = new Intl.DateTimeFormat(locale === "ar" ? "ar-OM-u-nu-latn" : "en-GB", { dateStyle: "medium" });

  const List = ({ items }: { items: typeof added }) =>
    items.length === 0 ? (
      <p className="text-sm text-muted">{t("noneYet")}</p>
    ) : (
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((d) => {
          const img = d.images[0];
          const photos3d = d.archetype && archetypes[d.archetype]?.basis === "photos";
          return (
            <li key={d.id} className="overflow-hidden rounded-card border border-line bg-surface">
              <div className="grid h-40 place-items-center bg-canvas">
                {img ? <Image src={img.url} alt="" width={img.width} height={img.height} className="max-h-40 w-auto object-contain" /> : <ImageOff className="size-8 text-muted/50" />}
              </div>
              <div className="space-y-2 p-4">
                <p className="font-semibold text-navy">{locale === "ar" ? d.nameAr || d.nameEn : d.nameEn}</p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                  <StatusBadge status={d.status} label={t(`status_${d.status}`)} />
                  {d.sourceItemNos.length > 0 && <span dir="ltr">#{d.sourceItemNos.join("+")}</span>}
                  <span>{t("photosCount", { n: d.images.length })}</span>
                  {photos3d && <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700"><Box className="size-3" />{t("has3dPhotos")}</span>}
                </div>
                <p className="text-xs text-muted">{t("addedOn")}: {fmt.format(d.createdAt)} · {t("colQty")}: <span dir="ltr">{d.quantity}</span></p>
                <div className="flex gap-3 pt-1 text-sm">
                  <Link href={`/admin/devices/${d.id}`} className="inline-flex items-center gap-1 font-medium text-teal hover:underline"><Pencil className="size-4" />{t("edit")}</Link>
                  {d.status === "PUBLISHED" && <Link href={`/equipment/${d.slug}`} target="_blank" className="inline-flex items-center gap-1 font-medium text-teal hover:underline"><ExternalLink className="size-4" />{t("openPublic")}</Link>}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    );

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-navy">{t("newDevicesTitle")}</h1>
      <p className="text-sm text-muted">{t("newDevicesIntro")}</p>
      <Card title={`${t("addedOutside")} (${added.length})`}><List items={added} /></Card>
      <Card title={`${t("updatedWithPhotos")} (${updated.length})`}><List items={updated} /></Card>
    </div>
  );
}
