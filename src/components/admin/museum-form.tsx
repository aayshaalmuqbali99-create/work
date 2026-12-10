"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2, Plus, Save, Trash2 } from "lucide-react";
import { saveMuseumItemAction } from "@/features/museum/actions";
import type { FormState } from "@/features/admin/schemas";
import type { MuseumSection } from "@/features/museum/schema";
import { btnPrimary, btnSecondary, Card, Field, inputCls } from "./ui";

export interface MuseumFormValues {
  id: string | null;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  number: string;
  slug: string;
  kind: "OBJECT" | "PHOTO" | "DOCUMENT";
  hallAr: string;
  hallEn: string;
  summaryAr: string;
  summaryEn: string;
  bodyAr: string;
  bodyEn: string;
  factsAr: string[];
  factsEn: string[];
  stepsTitleAr: string;
  stepsTitleEn: string;
  stepsAr: string[];
  stepsEn: string[];
  sections: MuseumSection[];
  references: { label: string; url: string }[];
  videoCaptionAr: string;
  videoCaptionEn: string;
  sortOrder: number;
}

const empty: MuseumSection = { titleAr: "", titleEn: "", bodyAr: "", bodyEn: "" };

export function MuseumForm({ values, halls = [] }: { values: MuseumFormValues; halls?: { ar: string; en: string }[] }) {
  const t = useTranslations("MuseumAdmin");
  const [state, action, pending] = useActionState<FormState, FormData>(saveMuseumItemAction, { ok: false });
  const [sections, setSections] = useState<MuseumSection[]>(values.sections);
  const [showSaved, setShowSaved] = useState(false);
  const err = (k: string) => (state.fieldErrors?.[k] ? t(`err_${state.fieldErrors[k]}`) : undefined);
  const inv = (k: string) => ({ "aria-invalid": !!err(k), "aria-describedby": err(k) ? `${k}-error` : undefined });

  useEffect(() => {
    if (state.ok && state.at) {
      setShowSaved(true);
      const id = setTimeout(() => setShowSaved(false), 3500);
      return () => clearTimeout(id);
    }
  }, [state.ok, state.at]);

  const ar = (name: keyof MuseumFormValues, label: string, opts: { rows?: number; help?: string; join?: boolean; list?: string } = {}) => {
    const v = values[name];
    const def = Array.isArray(v) ? (v as string[]).join("\n") : String(v ?? "");
    const isAr = name.endsWith("Ar");
    const props = { id: name, name, defaultValue: def, dir: isAr ? "rtl" : "ltr", lang: isAr ? "ar" : "en", className: inputCls, list: opts.list, ...inv(name) } as const;
    return (
      <Field key={name} label={label} htmlFor={name} help={opts.help} error={err(name)}>
        {opts.rows ? <textarea rows={opts.rows} {...props} /> : <input {...props} />}
      </Field>
    );
  };

  const setSec = (i: number, k: keyof MuseumSection, v: string) => setSections((s) => s.map((x, j) => (j === i ? { ...x, [k]: v } : x)));

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        data.set("sections", JSON.stringify(sections));
        startTransition(() => action(data));
      }}
    >
      <input type="hidden" name="id" value={values.id ?? ""} />

      <Card title={t("secBasics")}>
        <div className="grid gap-4 md:grid-cols-2">
          {ar("titleAr", t("titleAr"))}
          {ar("titleEn", t("titleEn"))}
          {ar("subtitleAr", t("subtitleAr"), { help: t("subtitleHelp") })}
          {ar("subtitleEn", t("subtitleEn"))}
          <Field label={t("number")} htmlFor="number" help={t("numberHelp")} error={err("number")}>
            <input id="number" name="number" defaultValue={values.number} dir="ltr" className={`${inputCls} font-mono`} {...inv("number")} />
          </Field>
          <Field label={t("kind")} htmlFor="kind">
            <select id="kind" name="kind" defaultValue={values.kind} className={inputCls}>
              {(["OBJECT", "PHOTO", "DOCUMENT"] as const).map((k) => <option key={k} value={k}>{t(`kind_${k}`)}</option>)}
            </select>
          </Field>
          {ar("hallAr", t("hallAr"), { help: t("hallHelp"), list: "museum-halls-ar" })}
          {ar("hallEn", t("hallEn"), { list: "museum-halls-en" })}
          <datalist id="museum-halls-ar">{[...new Set(halls.map((h) => h.ar).filter(Boolean))].map((h) => <option key={h} value={h} />)}</datalist>
          <datalist id="museum-halls-en">{[...new Set(halls.map((h) => h.en).filter(Boolean))].map((h) => <option key={h} value={h} />)}</datalist>
          <Field label={t("slug")} htmlFor="slug" help={t("slugHelp")} error={err("slug")}>
            <input id="slug" name="slug" defaultValue={values.slug} dir="ltr" className={`${inputCls} font-mono`} {...inv("slug")} />
          </Field>
          <Field label={t("sortOrder")} htmlFor="sortOrder" help={t("sortOrderHelp")} error={err("sortOrder")}>
            <input id="sortOrder" name="sortOrder" type="number" step={1} defaultValue={values.sortOrder} dir="ltr" className={inputCls} {...inv("sortOrder")} />
          </Field>
        </div>
      </Card>

      <Card title={t("secText")}>
        <p className="mb-4 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">{t("verifiedOnly")}</p>
        <div className="grid gap-4 md:grid-cols-2">
          {ar("summaryAr", t("summaryAr"), { rows: 3, help: t("summaryHelp") })}
          {ar("summaryEn", t("summaryEn"), { rows: 3 })}
          {ar("bodyAr", t("bodyAr"), { rows: 7, help: t("bodyHelp") })}
          {ar("bodyEn", t("bodyEn"), { rows: 7 })}
        </div>
      </Card>

      <Card title={t("secFacts")}>
        <div className="grid gap-4 md:grid-cols-2">
          {ar("factsAr", t("factsAr"), { rows: 7, help: t("factsHelp") })}
          {ar("factsEn", t("factsEn"), { rows: 7 })}
        </div>
      </Card>

      <Card title={t("secSteps")}>
        <div className="grid gap-4 md:grid-cols-2">
          {ar("stepsTitleAr", t("stepsTitleAr"), { help: t("stepsTitleHelp") })}
          {ar("stepsTitleEn", t("stepsTitleEn"))}
          {ar("stepsAr", t("stepsAr"), { rows: 5, help: t("stepsHelp") })}
          {ar("stepsEn", t("stepsEn"), { rows: 5 })}
        </div>
      </Card>

      <Card
        title={t("secSections")}
        actions={
          <button type="button" className={btnSecondary} onClick={() => setSections((s) => [...s, { ...empty }])} disabled={sections.length >= 20}>
            <Plus className="size-4" aria-hidden="true" />{t("addSection")}
          </button>
        }
      >
        {sections.length === 0 && <p className="text-sm text-muted">{t("noSections")}</p>}
        <div className="space-y-4">
          {sections.map((s, i) => (
            <fieldset key={i} className="rounded-xl border border-line p-4">
              <legend className="px-1 text-sm font-semibold text-navy">{t("sectionN", { n: i + 1 })}</legend>
              <div className="grid gap-3 md:grid-cols-2">
                <Field label={t("secTitleAr")} htmlFor={`s${i}ta`}><input id={`s${i}ta`} value={s.titleAr} onChange={(e) => setSec(i, "titleAr", e.target.value)} dir="rtl" className={inputCls} /></Field>
                <Field label={t("secTitleEn")} htmlFor={`s${i}te`}><input id={`s${i}te`} value={s.titleEn} onChange={(e) => setSec(i, "titleEn", e.target.value)} dir="ltr" className={inputCls} /></Field>
                <Field label={t("secBodyAr")} htmlFor={`s${i}ba`}><textarea id={`s${i}ba`} rows={5} value={s.bodyAr} onChange={(e) => setSec(i, "bodyAr", e.target.value)} dir="rtl" className={inputCls} /></Field>
                <Field label={t("secBodyEn")} htmlFor={`s${i}be`}><textarea id={`s${i}be`} rows={5} value={s.bodyEn} onChange={(e) => setSec(i, "bodyEn", e.target.value)} dir="ltr" className={inputCls} /></Field>
              </div>
              <button type="button" className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-red-700" onClick={() => setSections((x) => x.filter((_, j) => j !== i))}>
                <Trash2 className="size-4" aria-hidden="true" />{t("removeSection")}
              </button>
            </fieldset>
          ))}
        </div>
        {err("sections") && <p className="mt-2 text-xs font-medium text-red-600">{err("sections")}</p>}
      </Card>

      <Card title={t("secRefs")}>
        <Field label={t("references")} htmlFor="references" help={t("referencesHelp")} error={err("references")}>
          <textarea id="references" name="references" rows={4} dir="auto" defaultValue={values.references.map((r) => (r.url ? `${r.label} | ${r.url}` : r.label)).join("\n")} className={inputCls} {...inv("references")} />
        </Field>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {ar("videoCaptionAr", t("videoCaptionAr"))}
          {ar("videoCaptionEn", t("videoCaptionEn"))}
        </div>
      </Card>

      <div className="sticky bottom-0 z-10 -mx-1 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface/95 p-3 shadow-lg backdrop-blur">
        <button type="submit" disabled={pending} className={btnPrimary}>
          <Save className="size-4" aria-hidden="true" />
          {pending ? t("saving") : values.id ? t("save") : t("create")}
        </button>
        <p role="status" aria-live="polite" className="text-sm">
          {showSaved && <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700"><CheckCircle2 className="size-4" />{t("saved")}</span>}
          {!state.ok && state.message && <span className="font-medium text-red-600">{t(`err_${state.message}`)}</span>}
        </p>
      </div>
    </form>
  );
}
