"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import type { ContributionStatus } from "@prisma/client";
import { Landmark, Trash2 } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { createMuseumDraftAction, deleteContributionAction, updateContributionAction } from "@/features/contributions/actions";
import { CONTRIBUTION_STATUSES } from "@/features/contributions/constants";
import { btnDanger, btnPrimary, btnSecondary, inputCls } from "./ui";


export function ContributionControls({ id, status, note, museumItemId }: { id: string; status: ContributionStatus; note: string; museumItemId: string | null }) {
  const t = useTranslations("Admin");
  const router = useRouter();
  const [s, setS] = useState(status);
  const [n, setN] = useState(note);
  const [pending, start] = useTransition();
  const [saved, setSaved] = useState(false);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-2">
        <label className="text-xs text-muted">
          {t("colStatus")}
          <select value={s} onChange={(e) => { setS(e.target.value as ContributionStatus); setSaved(false); }} className={`${inputCls} mt-1 w-44`}>
            {CONTRIBUTION_STATUSES.map((x) => <option key={x} value={x}>{t(`cstatus_${x}`)}</option>)}
          </select>
        </label>
        <label className="min-w-48 flex-1 text-xs text-muted">
          {t("adminNote")}
          <input value={n} onChange={(e) => { setN(e.target.value); setSaved(false); }} placeholder={t("contribNotePh")} className={`${inputCls} mt-1`} />
        </label>
        <button type="button" disabled={pending} className={btnPrimary} onClick={() => start(async () => { const r = await updateContributionAction(id, s, n); setSaved(r.ok); router.refresh(); })}>
          {saved ? t("saved") : t("save")}
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {!museumItemId && (
          <button type="button" disabled={pending} className={btnSecondary}
            onClick={() => window.confirm(t("contribToMuseumConfirm")) && start(async () => { const r = await createMuseumDraftAction(id); if (r.itemId) router.push(`/admin/museum/${r.itemId}`); })}>
            <Landmark className="size-4" />{t("contribToMuseum")}
          </button>
        )}
        <button type="button" disabled={pending} className={btnDanger}
          onClick={() => window.confirm(t("contribDeleteConfirm")) && start(async () => { await deleteContributionAction(id); router.refresh(); })}>
          <Trash2 className="size-4" />{t("contribDelete")}
        </button>
      </div>
    </div>
  );
}
