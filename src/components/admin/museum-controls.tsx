"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Archive, Eye, EyeOff, RotateCcw, Trash2 } from "lucide-react";
import type { ContentStatus } from "@prisma/client";
import { deleteMuseumItemAction, setMuseumStatusAction } from "@/features/museum/actions";
import { btnDanger, btnPrimary, btnSecondary } from "./ui";

export function MuseumStatusControls({ id, status }: { id: string; status: ContentStatus }) {
  const t = useTranslations("MuseumAdmin");
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = (next: ContentStatus, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    start(async () => {
      const r = await setMuseumStatusAction(id, next);
      setError(r.ok ? null : t(`err_${r.message ?? "forbidden"}`));
    });
  };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {status === "DRAFT" && <button type="button" disabled={pending} onClick={() => run("PUBLISHED")} className={btnPrimary}><Eye className="size-4" aria-hidden="true" />{t("publish")}</button>}
        {status === "PUBLISHED" && <button type="button" disabled={pending} onClick={() => run("DRAFT")} className={btnSecondary}><EyeOff className="size-4" aria-hidden="true" />{t("unpublish")}</button>}
        {status === "ARCHIVED" ? (
          <button type="button" disabled={pending} onClick={() => run("DRAFT")} className={btnSecondary}><RotateCcw className="size-4" aria-hidden="true" />{t("restore")}</button>
        ) : (
          <button type="button" disabled={pending} onClick={() => run("ARCHIVED", t("confirmArchive"))} className={btnDanger}><Archive className="size-4" aria-hidden="true" />{t("archive")}</button>
        )}
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}

export function DeleteMuseumItem({ id, name }: { id: string; name: string }) {
  const t = useTranslations("MuseumAdmin");
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={pending}
        className={btnDanger}
        onClick={() => {
          if (!window.confirm(t("deleteConfirm", { name }))) return;
          start(async () => {
            const r = await deleteMuseumItemAction(id);
            if (r && !r.ok) setError(t(`err_${r.message ?? "forbidden"}`));
          });
        }}
      >
        <Trash2 className="size-4" aria-hidden="true" />{t("delete")}
      </button>
      <p className="text-xs text-muted">{t("deleteHelp")}</p>
      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
