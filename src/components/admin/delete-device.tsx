"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Trash2 } from "lucide-react";
import { deleteDeviceAction } from "@/features/admin/device-actions";
import { btnDanger } from "./ui";

export function DeleteDevice({ id, name }: { id: string; name: string }) {
  const t = useTranslations("Admin");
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
            const r = await deleteDeviceAction(id);
            if (r && !r.ok) setError(t(r.message ?? "forbidden"));
          });
        }}
      >
        <Trash2 className="size-4" aria-hidden="true" />{t("deleteDevice")}
      </button>
      <p className="text-xs text-muted">{t("deleteHelp")}</p>
      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
