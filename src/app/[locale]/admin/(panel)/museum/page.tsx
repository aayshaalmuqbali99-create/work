import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ContentStatus, Prisma } from "@prisma/client";
import { ImageOff, Landmark, MonitorPlay, Plus, Search } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { requirePageUser } from "@/features/admin/queries";
import { btnPrimary, btnSecondary, inputCls, StatusBadge } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

const STATUSES: ContentStatus[] = ["PUBLISHED", "DRAFT", "ARCHIVED"];

export default async function AdminMuseumPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ status?: string; q?: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requirePageUser();
  const sp = await searchParams;
  const status = STATUSES.includes(sp.status as ContentStatus) ? (sp.status as ContentStatus) : undefined;
  const t = await getTranslations("MuseumAdmin");
  const ta = await getTranslations("Admin");
  const where: Prisma.MuseumItemWhereInput = { deletedAt: null, ...(status ? { status } : {}) };
  const q = sp.q?.trim();
  if (q) where.OR = ["titleAr", "titleEn", "number", "hallAr", "hallEn"].map((k) => ({ [k]: { contains: q, mode: "insensitive" } }));
  const [items, counts] = await Promise.all([
    db.museumItem.findMany({ where, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }], include: { images: { take: 1, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }, _count: { select: { images: true } } } }),
    db.museumItem.groupBy({ by: ["status"], where: { deletedAt: null }, _count: true }),
  ]);
  const count = Object.fromEntries(counts.map((c) => [c.status, c._count])) as Partial<Record<ContentStatus, number>>;
  const total = Object.values(count).reduce((a, b) => a + (b ?? 0), 0);
  const tabHref = (s?: ContentStatus) => {
    const p = new URLSearchParams();
    if (s) p.set("status", s);
    if (q) p.set("q", q);
    const qs = p.toString();
    return qs ? `/admin/museum?${qs}` : "/admin/museum";
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-navy"><Landmark className="size-6" aria-hidden="true" />{t("title")}</h1>
          <p className="mt-1 text-sm text-muted">{t("intro")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`/${locale}/heritage-screen`} target="_blank" rel="noopener" className={btnSecondary} title={t("screenHelp")}><MonitorPlay className="size-4" />{t("screen")}</a>
          <Link href="/admin/museum/new" className={btnPrimary}><Plus className="size-4" />{t("new")}</Link>
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <nav className="flex flex-wrap gap-1.5" aria-label={t("colStatus")}>
          {[undefined, ...STATUSES].map((s) => (
            <Link key={s ?? "all"} href={tabHref(s)} aria-current={status === s ? "page" : undefined}
              className={cn("rounded-full border px-3.5 py-1.5 text-sm font-medium", status === s ? "border-navy bg-navy text-white" : "border-line bg-surface text-navy hover:border-teal")}>
              {s ? ta(`status_${s}`) : ta("statusAll")} <span className="ms-1 text-xs opacity-70">{s ? count[s] ?? 0 : total}</span>
            </Link>
          ))}
        </nav>
        <form className="relative lg:ms-auto lg:w-72" role="search">
          {status && <input type="hidden" name="status" value={status} />}
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input name="q" type="search" defaultValue={q} placeholder={t("search")} aria-label={t("search")} className={cn(inputCls, "ps-9")} />
        </form>
      </div>

      <div className="overflow-x-auto rounded-card border border-line bg-surface">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="border-b border-line bg-canvas text-xs text-muted">
            <tr>
              <th className="p-3 text-start font-medium">{t("colPiece")}</th>
              <th className="p-3 text-start font-medium">{t("colNumber")}</th>
              <th className="p-3 text-start font-medium">{t("colHall")}</th>
              <th className="p-3 text-start font-medium">{t("colStatus")}</th>
              <th className="p-3 text-start font-medium">{t("colMedia")}</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-muted">{t("empty")}</td></tr>}
            {items.map((it) => {
              const img = it.images[0];
              const title = locale === "ar" ? it.titleAr || it.titleEn : it.titleEn || it.titleAr;
              return (
                <tr key={it.id} className="hover:bg-canvas/60">
                  <td className="p-3">
                    <Link href={`/admin/museum/${it.id}`} className="flex items-center gap-3">
                      <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-canvas">
                        {img ? <Image src={img.url} alt="" width={img.width} height={img.height} className="max-h-12 w-auto object-contain" /> : <ImageOff className="size-5 text-muted/60" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-navy">{title}</span>
                        <span className="block truncate text-xs text-muted">{t(`kind_${it.kind}`)}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="p-3 font-mono text-xs" dir="ltr">{it.number || "—"}</td>
                  <td className="p-3">{(locale === "ar" ? it.hallAr || it.hallEn : it.hallEn || it.hallAr) || "—"}</td>
                  <td className="p-3"><StatusBadge status={it.status} label={ta(`status_${it.status}`)} /></td>
                  <td className="p-3 text-xs text-muted">{t("mediaCount", { photos: it._count.images })}{it.videoUrl ? ` · ${t("hasVideo")}` : ""}</td>
                  <td className="p-3 text-end"><Link href={`/admin/museum/${it.id}`} className="font-medium text-navy hover:underline">{t("edit")}</Link></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
