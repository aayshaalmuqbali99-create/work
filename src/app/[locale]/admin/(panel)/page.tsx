import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { AlertTriangle, Camera, CameraOff, ClipboardCheck, Cpu, FileEdit, Package, Boxes } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getDashboard } from "@/features/admin/queries";
import { Card } from "@/components/admin/ui";
import { ActivityList } from "@/components/admin/activity-list";

export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Admin");
  const format = await getFormatter();
  const d = await getDashboard();
  const kpis = [
    { label: t("kpiPublished"), value: d.published, icon: Cpu, href: "/admin/devices?status=PUBLISHED" },
    { label: t("kpiUnits"), value: d.publishedUnits, icon: Package },
    { label: t("kpiReview"), value: d.review, icon: ClipboardCheck, href: "/admin/devices?status=REVIEW", warn: d.review > 0 },
    { label: t("kpiDraft"), value: d.draft, icon: FileEdit, href: "/admin/devices?status=DRAFT" },
    { label: t("kpiAllUnits"), value: d.allUnits, icon: Boxes },
    { label: t("kpiUnverified"), value: d.unverified, icon: AlertTriangle, warn: d.unverified > 0 },
  ];
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy">{t("dashTitle")}</h1>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map(({ label, value, icon: Icon, href, warn }) => {
          const body = (
            <div className="flex items-center gap-4 rounded-card border border-line bg-surface p-5 transition hover:border-teal/40">
              <span className={`grid size-11 place-items-center rounded-xl ${warn ? "bg-amber-100 text-amber-700" : "bg-teal-light text-teal"}`}>
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-2xl font-bold text-navy" dir="ltr">{format.number(value)}</p>
                <p className="text-sm text-muted">{label}</p>
              </div>
            </div>
          );
          return <li key={label}>{href ? <Link href={href}>{body}</Link> : body}</li>;
        })}
      </ul>
      <Card title={t("progressTitle")}>
        <div className="space-y-4">
          <div>
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2 text-sm">
              <span className="font-medium text-navy">
                {t("progressDone", { done: d.photographedCount, total: d.totalDevices })}
              </span>
              <span className="text-muted">{t("progressLeft", { left: d.remaining.length })}</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-canvas" role="progressbar" aria-valuemin={0} aria-valuemax={d.totalDevices} aria-valuenow={d.photographedCount}>
              <div className="h-full rounded-full bg-teal" style={{ width: `${(d.photographedCount / Math.max(d.totalDevices, 1)) * 100}%` }} />
            </div>
          </div>
          <p className="text-sm text-muted">{t("progressHelp")}</p>
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-canvas text-xs text-muted">
                <tr>
                  <th className="p-2.5 text-start font-medium">{t("colItemNo")}</th>
                  <th className="p-2.5 text-start font-medium">{t("colDevice")}</th>
                  <th className="p-2.5 text-start font-medium">{t("colQty")}</th>
                  <th className="p-2.5 text-start font-medium">{t("colPhoto")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {d.remaining.map((r) => (
                  <tr key={r.id} className="hover:bg-canvas/60">
                    <td className="p-2.5 font-mono text-navy" dir="ltr">{r.sourceItemNos.join(" + ") || "—"}</td>
                    <td className="p-2.5">
                      <Link href={`/admin/devices/${r.id}`} className="font-medium text-navy hover:text-teal">{locale === "ar" ? r.nameAr || r.nameEn : r.nameEn}</Link>
                    </td>
                    <td className="p-2.5" dir="ltr">{r.quantity}</td>
                    <td className="p-2.5">
                      {r.noPhoto ? (
                        <span className="inline-flex items-center gap-1 text-red-600"><CameraOff className="size-4" aria-hidden="true" />{t("photoNone")}</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-amber-700"><Camera className="size-4" aria-hidden="true" />{t("photoWorkbook")}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Card>
      <Card title={t("recent")} actions={<Link href="/admin/activity" className="text-sm font-medium text-teal">{t("navActivity")}</Link>}>
        <ActivityList entries={d.recent} locale={locale} compact />
      </Card>
    </div>
  );
}
