import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import type { ContributionStatus } from "@prisma/client";
import { ExternalLink, Mail, MessageCircle, Phone } from "lucide-react";
import { Link, redirect } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { requirePageUser } from "@/features/admin/queries";
import type { Photo } from "@/features/contributions/actions";
import { Card, StatusBadge } from "@/components/admin/ui";
import { ContributionControls } from "@/components/admin/contribution-controls";
import { CONTRIBUTION_STATUSES } from "@/features/contributions/constants";
import { cn } from "@/lib/utils";

const BADGE: Record<ContributionStatus, string> = { NEW: "REVIEW", IN_REVIEW: "DRAFT", CONTACTED: "DRAFT", ACCEPTED: "PUBLISHED", PUBLISHED: "PUBLISHED", DECLINED: "ARCHIVED" };
/** WhatsApp wants the full international number; Omani numbers are often written without +968. */
const waNumber = (phone: string) => {
  const d = phone.replace(/\D/g, "").replace(/^00/, "");
  return d.length === 8 ? `968${d}` : d;
};

/** Admin-only inbox of heritage material sent by employees. */
export default async function ContributionsPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ status?: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const me = await requirePageUser();
  if (me.role !== "ADMIN") redirect({ href: "/admin", locale: await getLocale() });
  const t = await getTranslations("Admin");
  const { status } = await searchParams;
  const filter = CONTRIBUTION_STATUSES.includes(status as ContributionStatus) ? (status as ContributionStatus) : undefined;
  const [items, counts] = await Promise.all([
    db.contribution.findMany({ where: { deletedAt: null, ...(filter ? { status: filter } : {}) }, orderBy: { createdAt: "desc" }, take: 200 }),
    db.contribution.groupBy({ by: ["status"], where: { deletedAt: null }, _count: true }),
  ]);
  const museumIds = items.map((c) => c.museumItemId).filter((x): x is string => !!x);
  const museum = museumIds.length ? await db.museumItem.findMany({ where: { id: { in: museumIds }, deletedAt: null }, select: { id: true, slug: true, status: true } }) : [];
  const count = (s?: ContributionStatus) => (s ? counts.find((c) => c.status === s)?._count ?? 0 : counts.reduce((a, c) => a + c._count, 0));
  const fmt = new Intl.DateTimeFormat(locale === "ar" ? "ar-OM-u-nu-latn" : "en-GB", { dateStyle: "medium", timeStyle: "short" });
  const tabs: (ContributionStatus | undefined)[] = [undefined, ...CONTRIBUTION_STATUSES];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-navy">{t("contribTitle")}</h1>
        <p className="mt-1 text-sm text-muted">{t("contribIntro")}</p>
      </div>
      <nav aria-label={t("colStatus")} className="flex flex-wrap gap-2">
        {tabs.map((s) => (
          <Link key={s ?? "all"} href={s ? `/admin/contributions?status=${s}` : "/admin/contributions"} aria-current={filter === s ? "page" : undefined}
            className={cn("rounded-full border px-3.5 py-1.5 text-sm font-medium", filter === s ? "border-navy bg-navy text-white" : "border-line bg-surface text-navy hover:border-teal")}>
            {s ? t(`cstatus_${s}`) : t("contribAll")} <span className="opacity-70" dir="ltr">{count(s)}</span>
          </Link>
        ))}
      </nav>
      {items.length === 0 ? (
        <Card><p className="text-sm text-muted">{t("contribNone")}</p></Card>
      ) : (
        <ul className="space-y-4">
          {items.map((c) => {
            const photos = c.photos as unknown as Photo[];
            const m = museum.find((x) => x.id === c.museumItemId);
            return (
              <li key={c.id}>
                <Card>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={BADGE[c.status]} label={t(`cstatus_${c.status}`)} />
                    <span className="rounded-full bg-[#FFF3E8] px-2.5 py-0.5 text-xs font-semibold text-[#B35500]">{t(`ckind_${c.kind}`)}</span>
                    <time className="text-xs text-muted">{fmt.format(c.createdAt)}</time>
                  </div>
                  <h2 className="mt-3 text-lg font-bold text-navy">{c.title}</h2>
                  <dl className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
                    {c.era && <div><dt className="inline">{t("contribEra")}: </dt><dd className="inline text-ink">{c.era}</dd></div>}
                    {c.place && <div><dt className="inline">{t("contribPlace")}: </dt><dd className="inline text-ink">{c.place}</dd></div>}
                    {c.whereNow && <div><dt className="inline">{t("contribWhereNow")}: </dt><dd className="inline text-ink">{c.whereNow}</dd></div>}
                  </dl>
                  <p className="mt-3 whitespace-pre-line rounded-lg border border-line p-3 text-sm text-ink">{c.description}</p>
                  {photos.length > 0 && (
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {photos.map((p) => (
                        <li key={p.url}>
                          <a href={p.url} target="_blank" rel="noopener" className="block overflow-hidden rounded-lg border border-line bg-canvas">
                            {/* eslint-disable-next-line @next/next/no-img-element -- private file, served only to signed-in admins */}
                            <img src={p.url} alt="" width={p.width} height={p.height} className="h-28 w-auto object-cover" loading="lazy" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-4 rounded-xl bg-canvas p-3 text-sm">
                    <p className="font-semibold text-navy">
                      {c.name} <span className="font-normal text-muted">· {t("contribEmployeeNo")} <span dir="ltr">{c.employeeNo}</span>{c.department ? ` · ${c.department}` : ""}</span>
                    </p>
                    <p className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
                      <a href={`tel:${c.phone.replace(/[^+\d]/g, "")}`} className="inline-flex items-center gap-1 text-navy hover:underline" dir="ltr"><Phone className="size-4" />{c.phone}</a>
                      <a href={`https://wa.me/${waNumber(c.phone)}`} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-emerald-700 hover:underline"><MessageCircle className="size-4" />{t("contribWhatsapp")}</a>
                      {c.email && <a href={`mailto:${c.email}?subject=${encodeURIComponent(c.title)}`} className="inline-flex items-center gap-1 text-navy hover:underline" dir="ltr"><Mail className="size-4" />{c.email}</a>}
                    </p>
                    <p className="mt-2 text-xs text-muted">{c.creditName ? t("contribCreditYes") : t("contribCreditNo")}</p>
                  </div>
                  {m && (
                    <p className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                      <span className="text-muted">{t("contribMuseumPiece")}:</span>
                      <StatusBadge status={m.status} label={t(`status_${m.status}`)} />
                      <Link href={`/admin/museum/${m.id}`} className="font-semibold text-navy hover:underline">{t("contribOpenPiece")}</Link>
                      {m.status === "PUBLISHED" && <Link href={`/museum/${m.slug}`} className="inline-flex items-center gap-1 text-navy hover:underline"><ExternalLink className="size-4" />{t("viewSite")}</Link>}
                    </p>
                  )}
                  <div className="mt-4 border-t border-line pt-4">
                    <ContributionControls id={c.id} status={c.status} note={c.adminNote} museumItemId={m ? m.id : null} />
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
