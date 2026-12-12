"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Camera, CheckCircle2, Cpu, FileText, ImagePlus, Lightbulb, Send, X } from "lucide-react";
import { submitContributionAction, type ContributionFormState } from "@/features/contributions/actions";
import { cn } from "@/lib/utils";

const MAX_PHOTOS = 6;
const input = "w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm outline-none transition focus:border-[#2D13EA] focus:ring-4 focus:ring-[#2D13EA]/10 aria-[invalid=true]:border-red-500";
type Kind = "PHOTO" | "DEVICE" | "DOCUMENT" | "INFO";

/** Phone photos are often 4–8 MB: shrink them in the browser (max 1800 px, JPEG) so several fit in one upload. */
async function shrink(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file; // the server checks and rejects what it cannot read
  }
}

export function ContributeForm() {
  const t = useTranslations("Contribute");
  const [state, action, pending] = useActionState<ContributionFormState, FormData>(submitContributionAction, { ok: false });
  const [kind, setKind] = useState<Kind>("PHOTO");
  const [photos, setPhotos] = useState<{ file: File; url: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const err = (k: string) => (state.fieldErrors?.[k] ? t(state.fieldErrors[k]) : undefined);
  useEffect(() => () => photos.forEach((p) => URL.revokeObjectURL(p.url)), [photos]);

  if (state.ok) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-[24px] border border-line bg-surface p-10 text-center shadow-sm">
        <CheckCircle2 className="size-14 text-emerald-600" aria-hidden="true" />
        <h2 className="text-2xl font-bold text-navy">{t("sentTitle")}</h2>
        <p className="max-w-lg text-muted">{t("sentText")}</p>
        <button type="button" onClick={() => window.location.reload()} className="mt-2 rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-navy hover:border-[#2D13EA]">{t("sendAnother")}</button>
      </div>
    );
  }

  const addFiles = async (list: FileList | null) => {
    if (!list?.length) return;
    setBusy(true);
    const room = MAX_PHOTOS - photos.length;
    const picked = Array.from(list).filter((f) => f.type.startsWith("image/")).slice(0, room);
    const shrunk = await Promise.all(picked.map(shrink));
    setPhotos((p) => [...p, ...shrunk.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
    setBusy(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  const field = (name: string, label: string, opts: { required?: boolean; type?: string; ltr?: boolean; help?: string; ac?: string; area?: boolean; placeholder?: string } = {}) => (
    <label className={cn("block space-y-1.5", opts.area && "sm:col-span-2")}>
      <span className="text-sm font-medium text-navy">{label}{opts.required && <span className="text-red-600"> *</span>}</span>
      {opts.area ? (
        <textarea name={name} rows={5} required={opts.required} placeholder={opts.placeholder} className={input} aria-invalid={!!err(name)} />
      ) : (
        <input name={name} type={opts.type ?? "text"} required={opts.required} autoComplete={opts.ac} placeholder={opts.placeholder} dir={opts.ltr ? "ltr" : undefined} className={input} aria-invalid={!!err(name)} />
      )}
      {err(name) ? <span className="block text-xs font-medium text-red-600">{err(name)}</span> : opts.help ? <span className="block text-xs text-muted">{opts.help}</span> : null}
    </label>
  );

  const kinds = [
    ["PHOTO", t("kindPhoto"), Camera],
    ["DEVICE", t("kindDevice"), Cpu],
    ["DOCUMENT", t("kindDocument"), FileText],
    ["INFO", t("kindInfo"), Lightbulb],
  ] as const;

  return (
    <form
      className="space-y-8 rounded-[24px] border border-line bg-surface p-6 shadow-sm sm:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        data.delete("photos");
        photos.forEach((p) => data.append("photos", p.file));
        startTransition(() => action(data));
      }}
    >
      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-navy">{t("kind")}</legend>
        <input type="hidden" name="kind" value={kind} />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {kinds.map(([value, label, Icon]) => (
            <button key={value} type="button" aria-pressed={kind === value} onClick={() => setKind(value)}
              className={cn("flex flex-col items-center gap-2 rounded-2xl border-2 p-4 text-center text-sm font-semibold transition", kind === value ? "border-[#2D13EA] bg-[#EEEBFF] text-[#2D13EA]" : "border-line text-ink hover:border-[#2D13EA]/40")}>
              <Icon className="size-6" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-1 text-lg font-bold text-navy">{t("aboutItem")}</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {field("title", t("title"), { required: true, placeholder: t(`titlePh_${kind}`) })}
          {field("era", t("era"), { help: t("eraHelp") })}
          {field("description", t("description"), { required: true, area: true, placeholder: t("descriptionPh") })}
          {field("place", t("place"))}
          {(kind === "DEVICE" || kind === "DOCUMENT") && field("whereNow", t("whereNow"), { help: t("whereNowHelp") })}
        </div>

        <div className="space-y-2">
          <span className="text-sm font-medium text-navy">{t("photos")}{kind === "PHOTO" && <span className="text-red-600"> *</span>}</span>
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {photos.map((p, i) => (
              <li key={p.url} className="relative aspect-square overflow-hidden rounded-xl border border-line bg-canvas">
                {/* eslint-disable-next-line @next/next/no-img-element -- local preview (blob URL) */}
                <img src={p.url} alt="" className="size-full object-cover" />
                <button type="button" onClick={() => setPhotos((x) => x.filter((_, j) => j !== i))} aria-label={t("removePhoto")} className="absolute end-1 top-1 grid size-7 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80"><X className="size-4" /></button>
              </li>
            ))}
            {photos.length < MAX_PHOTOS && (
              <li>
                <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-[#2D13EA]/40 text-center text-xs font-semibold text-[#2D13EA] hover:bg-[#EEEBFF]">
                  <ImagePlus className="size-6" aria-hidden="true" />
                  {busy ? t("preparing") : t("addPhotos")}
                  <input ref={fileRef} type="file" name="photos" accept="image/jpeg,image/png,image/webp,image/heic" multiple className="sr-only" onChange={(e) => addFiles(e.target.files)} />
                </label>
              </li>
            )}
          </ul>
          {err("photos") ? <p className="text-xs font-medium text-red-600">{err("photos")}</p> : <p className="text-xs text-muted">{t("photosHelp", { n: MAX_PHOTOS })}</p>}
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-1 text-lg font-bold text-navy">{t("aboutYou")}</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {field("name", t("name"), { required: true, ac: "name" })}
          {field("employeeNo", t("employeeNo"), { required: true, ltr: true })}
          {field("department", t("department"), { ac: "organization-title" })}
          {field("phone", t("phone"), { required: true, type: "tel", ltr: true, ac: "tel", help: t("phoneHelp") })}
          {field("email", t("email"), { type: "email", ltr: true, ac: "email" })}
        </div>
        <div aria-hidden="true" className="hidden"><input name="website" tabIndex={-1} autoComplete="off" /></div>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="creditName" className="mt-0.5 size-5 shrink-0 accent-[#2D13EA]" />
          <span>{t("creditName")}</span>
        </label>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="consent" required className="mt-0.5 size-5 shrink-0 accent-[#2D13EA]" aria-invalid={!!err("consent")} />
          <span>{t("consent")} <span className="text-red-600">*</span></span>
        </label>
        {err("consent") && <p className="text-xs font-medium text-red-600">{err("consent")}</p>}
      </fieldset>

      {state.message && !state.ok && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{t(state.message)}</p>}

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending || busy} className="inline-flex items-center gap-2 rounded-full bg-[#FF7800] px-7 py-3 font-bold text-white shadow-lg shadow-[#FF7800]/30 transition hover:bg-[#e86d00] disabled:opacity-60">
          <Send className="size-4 rtl:-scale-x-100" />{pending ? t("sending") : t("submit")}
        </button>
        <p className="text-xs text-muted">{t("privacy")}</p>
      </div>
    </form>
  );
}
