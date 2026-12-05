"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Check, Loader2 } from "lucide-react";
import { quickUpdateDeviceAction } from "@/features/admin/device-actions";
import { cn } from "@/lib/utils";

type Cond = "UNVERIFIED" | "NEW" | "USED";
const cls = "w-full rounded-lg border border-line bg-surface px-2 py-1.5 text-sm text-ink focus:border-teal focus:outline-none";

/** Inline quantity / condition / price editor for one row of the devices list. */
export function QuickEditRow({ id, quantity, condition, price }: { id: string; quantity: number; condition: Cond; price: string }) {
  const t = useTranslations("Admin");
  const [q, setQ] = useState(String(quantity));
  const [c, setC] = useState<Cond>(condition);
  const [p, setP] = useState(price);
  const [saved, setSaved] = useState({ q: String(quantity), c: condition, p: price });
  const [state, setState] = useState<"idle" | "ok" | "error">("idle");
  const [pending, start] = useTransition();
  const dirty = q !== saved.q || c !== saved.c || p !== saved.p;

  const save = () =>
    start(async () => {
      const r = await quickUpdateDeviceAction(id, { quantity: Number(q), condition: c, price: p });
      if (r.ok) {
        setSaved({ q, c, p });
        setState("ok");
        setTimeout(() => setState("idle"), 2500);
      } else setState("error");
    });

  return (
    <>
      <td className="p-2">
        <input aria-label={t("quantity")} type="number" min={0} step={1} value={q} onChange={(e) => setQ(e.target.value)} dir="ltr" className={cn(cls, "w-20")} />
      </td>
      <td className="p-2">
        <select aria-label={t("condition")} value={c} onChange={(e) => setC(e.target.value as Cond)} className={cn(cls, "w-36")}>
          {(["UNVERIFIED", "NEW", "USED"] as const).map((x) => <option key={x} value={x}>{t(`cond_${x}`)}</option>)}
        </select>
      </td>
      <td className="p-2">
        <input aria-label={t("marketPrice")} inputMode="decimal" placeholder="—" value={p} onChange={(e) => setP(e.target.value)} dir="ltr" className={cn(cls, "w-24")} />
      </td>
      <td className="p-2 text-end">
        <span className="inline-flex items-center gap-2">
          <button
            type="button"
            onClick={save}
            disabled={!dirty || pending}
            className="inline-flex items-center gap-1 rounded-full bg-navy px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-teal hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            {pending ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : <Check className="size-3.5" aria-hidden="true" />}
            {t("save")}
          </button>
          <span role="status" aria-live="polite" className="text-xs">
            {state === "ok" && <span className="text-emerald-700">{t("saved")}</span>}
            {state === "error" && <span className="text-red-600">{t("fixErrors")}</span>}
          </span>
        </span>
      </td>
    </>
  );
}
