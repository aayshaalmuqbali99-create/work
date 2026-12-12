"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { motion } from "motion/react";
import { ArrowLeft, Camera, Check, Cpu, FileText, ImagePlus, Landmark, Lightbulb, Send, ShieldCheck, Sparkles, UploadCloud, UserRound, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { submitContributionAction, type ContributionFormState } from "@/features/contributions/actions";
import { cn } from "@/lib/utils";

const MAX_PHOTOS = 6;
const EASE = [0.22, 1, 0.36, 1] as const;
const input =
  "w-full rounded-2xl border border-line bg-canvas/60 px-4 py-3 text-[15px] outline-none transition placeholder:text-muted/60 hover:border-[#2D13EA]/30 focus:border-[#2D13EA] focus:bg-surface focus:ring-4 focus:ring-[#2D13EA]/10 aria-[invalid=true]:border-red-500";

type Kind = "PHOTO" | "DEVICE" | "DOCUMENT" | "INFO";
type Translate = ReturnType<typeof useTranslations<"Contribute">>;

const KINDS: { value: Kind; icon: typeof Camera; tint: string }[] = [
  { value: "PHOTO", icon: Camera, tint: "bg-[#EEEBFF] text-[#2D13EA]" },
  { value: "DEVICE", icon: Cpu, tint: "bg-[#FFF1E3] text-[#D45F00]" },
  { value: "DOCUMENT", icon: FileText, tint: "bg-[#E3F8EE] text-[#0B7A50]" },
  { value: "INFO", icon: Lightbulb, tint: "bg-[#FFF6D6] text-[#7A5E00]" },
];
/** Which wizard step holds each field, so a server-side error opens the right step. */
const FIELD_STEP: Record<string, number> = { kind: 0, title: 1, era: 1, place: 1, whereNow: 1, description: 1, photos: 1, name: 2, employeeNo: 2, department: 2, phone: 2, email: 2, consent: 2 };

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

type PreviewProps = { t: Translate; kind: Kind; photo?: string; title: string; era: string; place: string; description: string; credit: string };

/** Live preview of the museum card the contribution could become. */
function PreviewCard({ t, kind, photo, title, era, place, description, credit }: PreviewProps) {
  const k = KINDS.find((x) => x.value === kind)!;
  const Icon = k.icon;
  const meta = [era, place].filter(Boolean).join(" · ");
  return (
    <div className="overflow-hidden rounded-[26px] bg-surface shadow-2xl shadow-navy/10 ring-1 ring-line">
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#1B1530] to-[#121018]">
        {photo ? (
          <motion.img key={photo} src={photo} alt="" initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease: EASE }} className="size-full object-cover" />
        ) : (
          <div className="grid size-full place-items-center">
            <div aria-hidden="true" className="absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_1px_1px,rgba(255,255,255,.18)_1px,transparent_0)] [background-size:22px_22px]" />
            <span className="relative grid size-20 place-items-center rounded-3xl bg-white/10 text-white ring-1 ring-white/15"><Icon className="size-9" aria-hidden="true" /></span>
          </div>
        )}
        <span className={cn("absolute start-3 top-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shadow-sm", k.tint)}>
          <Icon className="size-3.5" aria-hidden="true" />{t(`kind${kind[0]}${kind.slice(1).toLowerCase()}` as "kindPhoto")}
        </span>
      </div>
      <div className="p-5">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-[#E06A00]"><Landmark className="size-3.5" aria-hidden="true" />{t("previewLabel")}</p>
        <h3 className={cn("mt-1.5 text-xl font-bold leading-snug", title ? "text-ink" : "text-muted/50")}>{title || t("previewTitle")}</h3>
        {meta && <p className="mt-1 text-sm text-muted">{meta}</p>}
        <p className={cn("mt-3 line-clamp-4 whitespace-pre-line text-sm leading-relaxed", description ? "text-ink/80" : "text-muted/50")}>{description || t("previewText")}</p>
        {credit && <p className="mt-4 border-t border-line pt-3 text-xs text-muted">{t("previewCredit", { name: credit })}</p>}
      </div>
    </div>
  );
}

export function ContributeForm() {
  const t = useTranslations("Contribute");
  const rtl = useLocale() === "ar";
  const [state, action, pending] = useActionState<ContributionFormState, FormData>(submitContributionAction, { ok: false });
  const [step, setStep] = useState(0);
  const [kind, setKind] = useState<Kind>("PHOTO");
  const [photos, setPhotos] = useState<{ file: File; url: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [stepError, setStepError] = useState("");
  const [f, setF] = useState({ title: "", era: "", place: "", description: "", name: "", credit: false, consent: false });
  const fileRef = useRef<HTMLInputElement>(null);
  const panes = useRef<(HTMLDivElement | null)[]>([]);
  const topRef = useRef<HTMLDivElement>(null);
  const urls = useRef<string[]>([]);
  const err = (k: string) => (state.fieldErrors?.[k] ? t(state.fieldErrors[k]) : undefined);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF((x) => ({ ...x, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));

  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);
  // A server-side error opens the first step that has one.
  useEffect(() => {
    const keys = Object.keys(state.fieldErrors ?? {});
    if (keys.length) setStep(Math.min(...keys.map((k) => FIELD_STEP[k] ?? 2)));
  }, [state]);

  const go = (to: number) => {
    setStepError("");
    setStep(to);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const valid = (i: number) => {
    for (const el of Array.from(panes.current[i]?.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input:not([type=file]),textarea") ?? [])) {
      if (!el.checkValidity()) {
        el.reportValidity();
        return false;
      }
    }
    if (i === 1 && kind === "PHOTO" && photos.length === 0) return setStepError(t("photoRequired")), false;
    if (i === 2 && !f.consent) return setStepError(t("consentRequired")), false;
    return true;
  };

  const addFiles = async (list: FileList | null) => {
    if (!list?.length) return;
    setBusy(true);
    setStepError("");
    const picked = Array.from(list).filter((x) => x.type.startsWith("image/") || /\.(heic|heif)$/i.test(x.name)).slice(0, MAX_PHOTOS - photos.length);
    const shrunk = await Promise.all(picked.map(shrink));
    const added = shrunk.map((file) => ({ file, url: URL.createObjectURL(file) }));
    urls.current.push(...added.map((a) => a.url));
    setPhotos((p) => [...p, ...added]);
    setBusy(false);
    if (fileRef.current) fileRef.current.value = "";
  };
  const removePhoto = (i: number) =>
    setPhotos((p) => {
      URL.revokeObjectURL(p[i].url);
      return p.filter((_, j) => j !== i);
    });

  const preview = { t, kind, photo: photos[0]?.url, title: f.title, era: f.era, place: f.place, description: f.description, credit: f.credit ? f.name : "" };
  const steps = [
    { label: t("stepKind"), icon: Sparkles },
    { label: t("stepDetails"), icon: ImagePlus },
    { label: t("stepYou"), icon: UserRound },
  ];
  const slide = 36 * (rtl ? -1 : 1);

  if (state.ok) {
    return (
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}
        className="overflow-hidden rounded-[32px] bg-surface shadow-2xl shadow-navy/10 ring-1 ring-line">
        <div className="grid lg:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col items-center justify-center gap-5 p-8 text-center sm:p-12">
            <div className="relative grid size-24 place-items-center">
              <span aria-hidden="true" className="ls-ping absolute inset-0 rounded-full bg-emerald-400/40" />
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.15 }}
                className="relative grid size-24 place-items-center rounded-full bg-emerald-500 text-white shadow-xl shadow-emerald-500/30">
                <Check className="size-12" strokeWidth={3} aria-hidden="true" />
              </motion.span>
            </div>
            <h2 className="text-3xl font-bold text-ink">{t("sentTitle")}</h2>
            <p className="max-w-md leading-relaxed text-muted">{t("sentText")}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => window.location.reload()} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#FF7800] px-6 font-bold text-white shadow-lg shadow-[#FF7800]/30 transition hover:-translate-y-0.5 hover:bg-[#e86d00]">
                <Sparkles className="size-4" aria-hidden="true" />{t("sendAnother")}
              </button>
              <Link href="/museum" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line px-6 font-semibold text-navy transition hover:border-[#2D13EA]">
                <Landmark className="size-4" aria-hidden="true" />{t("visitMuseum")}
              </Link>
            </div>
          </div>
          <div className="bg-canvas p-6 sm:p-10">
            <p className="mb-4 text-sm font-semibold text-muted">{t("sentPreview")}</p>
            <PreviewCard {...preview} />
          </div>
        </div>
      </motion.div>
    );
  }

  const pane = (i: number, children: React.ReactNode) => (
    <motion.div
      ref={(el) => { panes.current[i] = el; }}
      hidden={step !== i}
      initial={false}
      animate={step === i ? { opacity: 1, x: 0 } : { opacity: 0, x: i > step ? slide : -slide }}
      transition={{ duration: 0.4, ease: EASE }}
    >
      {children}
    </motion.div>
  );
  const heading = (title: string, sub: string) => (
    <div className="mb-6">
      <h2 className="text-2xl font-bold text-ink">{title}</h2>
      <p className="mt-1 text-sm text-muted">{sub}</p>
    </div>
  );
  const field = (name: string, label: string, opts: { required?: boolean; type?: string; ltr?: boolean; help?: string; ac?: string; placeholder?: string; minLength?: number; value?: string; onChange?: React.ChangeEventHandler<HTMLInputElement> } = {}) => (
    <label className="block space-y-1.5">
      <span className="text-sm font-semibold text-ink">{label}{opts.required && <span className="text-[#FF7800]"> *</span>}</span>
      <input name={name} type={opts.type ?? "text"} required={opts.required} minLength={opts.minLength} autoComplete={opts.ac} placeholder={opts.placeholder} dir={opts.ltr ? "ltr" : undefined}
        value={opts.value} onChange={opts.onChange} className={input} aria-invalid={!!err(name)} />
      {err(name) ? <span className="block text-xs font-medium text-red-600">{err(name)}</span> : opts.help ? <span className="block text-xs text-muted">{opts.help}</span> : null}
    </label>
  );
  const toggle = (name: "creditName" | "consent", key: "credit" | "consent", label: string, required?: boolean) => (
    <label className={cn("flex cursor-pointer items-start gap-4 rounded-2xl border-2 p-4 transition", f[key] ? "border-[#2D13EA] bg-[#EEEBFF]/60" : "border-line hover:border-[#2D13EA]/30")}>
      <input type="checkbox" name={name} checked={f[key]} onChange={set(key)} className="peer sr-only" />
      <span aria-hidden="true" className={cn("relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition peer-focus-visible:ring-4 peer-focus-visible:ring-[#2D13EA]/25", f[key] ? "bg-[#2D13EA]" : "bg-line")}>
        <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-all", f[key] ? "start-[22px]" : "start-0.5")} />
      </span>
      <span className="text-sm leading-relaxed text-ink">{label}{required && <span className="text-[#FF7800]"> *</span>}</span>
    </label>
  );

  return (
    <div ref={topRef} className="grid scroll-mt-24 gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:items-start">
      <form
        noValidate
        className="rounded-[32px] bg-surface p-5 shadow-2xl shadow-navy/10 ring-1 ring-line sm:p-9"
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid(step)) return;
          if (step < 2) return go(step + 1);
          const data = new FormData(e.currentTarget);
          data.delete("photos");
          photos.forEach((p) => data.append("photos", p.file));
          startTransition(() => action(data));
        }}
      >
        {/* Progress */}
        <ol className="mb-8 flex items-center gap-2 sm:gap-3">
          {steps.map((s, i) => {
            const done = i < step;
            const Icon = done ? Check : s.icon;
            return (
              <li key={s.label} className={cn("flex items-center gap-2 sm:gap-3", i < steps.length - 1 && "flex-1")}>
                <button type="button" disabled={i >= step} onClick={() => go(i)} aria-current={i === step ? "step" : undefined}
                  className="flex shrink-0 items-center gap-2 rounded-full disabled:cursor-default">
                  <motion.span animate={{ scale: i === step ? 1.08 : 1 }}
                    className={cn("grid size-10 place-items-center rounded-full transition-colors", done ? "bg-[#2D13EA] text-white" : i === step ? "bg-[#FF7800] text-white ring-4 ring-[#FF7800]/20" : "bg-canvas text-muted ring-1 ring-line")}>
                    <Icon className="size-5" aria-hidden="true" />
                  </motion.span>
                  <span className={cn("hidden text-sm font-semibold md:block", i === step ? "text-ink" : "text-muted")}>{s.label}</span>
                </button>
                {i < steps.length - 1 && (
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line/70">
                    <motion.span className="block h-full rounded-full bg-gradient-to-r from-[#2D13EA] to-[#FF7800]" initial={false} animate={{ width: done ? "100%" : "0%" }} transition={{ duration: 0.5, ease: EASE }} />
                  </span>
                )}
              </li>
            );
          })}
        </ol>
        <p className="sr-only" aria-live="polite">{t("stepOf", { n: step + 1, total: 3, name: steps[step].label })}</p>

        {/* Step 1: what */}
        {pane(0, (
          <>
            {heading(t("kind"), t("kindSub"))}
            <input type="hidden" name="kind" value={kind} />
            <div className="grid gap-3 sm:grid-cols-2">
              {KINDS.map(({ value, icon: Icon, tint }) => {
                const on = kind === value;
                const label = t(`kind${value[0]}${value.slice(1).toLowerCase()}` as "kindPhoto");
                return (
                  <motion.button key={value} type="button" aria-pressed={on} whileHover={{ y: -3 }} whileTap={{ scale: 0.98 }}
                    onClick={() => setKind(value)}
                    className={cn("relative flex items-center gap-4 rounded-3xl border-2 p-5 text-start transition-colors", on ? "border-[#2D13EA] bg-[#EEEBFF]/50 shadow-lg shadow-[#2D13EA]/10" : "border-line hover:border-[#2D13EA]/30")}>
                    <span className={cn("grid size-14 shrink-0 place-items-center rounded-2xl", tint)}><Icon className="size-7" aria-hidden="true" /></span>
                    <span>
                      <span className="block text-base font-bold text-ink">{label}</span>
                      <span className="mt-0.5 block text-sm text-muted">{t(`hint_${value}`)}</span>
                    </span>
                    <motion.span initial={false} animate={{ scale: on ? 1 : 0, opacity: on ? 1 : 0 }} aria-hidden="true"
                      className="absolute end-3 top-3 grid size-6 place-items-center rounded-full bg-[#2D13EA] text-white">
                      <Check className="size-4" strokeWidth={3} />
                    </motion.span>
                  </motion.button>
                );
              })}
            </div>
          </>
        ))}

        {/* Step 2: details and photos */}
        {pane(1, (
          <>
            {heading(t("aboutItem"), t("aboutItemSub"))}
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">{field("title", t("title"), { required: true, minLength: 3, placeholder: t(`titlePh_${kind}`), value: f.title, onChange: set("title") })}</div>
              {field("era", t("era"), { help: t("eraHelp"), value: f.era, onChange: set("era") })}
              {field("place", t("place"), { value: f.place, onChange: set("place") })}
              <label className="block space-y-1.5 sm:col-span-2">
                <span className="flex items-baseline justify-between gap-2 text-sm font-semibold text-ink">
                  <span>{t("description")}<span className="text-[#FF7800]"> *</span></span>
                  <span className="text-xs font-normal text-muted" dir="ltr">{f.description.length} / 4000</span>
                </span>
                <textarea name="description" rows={5} required minLength={10} maxLength={4000} value={f.description} onChange={set("description")} placeholder={t("descriptionPh")} className={input} aria-invalid={!!err("description")} />
                {err("description") && <span className="block text-xs font-medium text-red-600">{err("description")}</span>}
              </label>
              {(kind === "DEVICE" || kind === "DOCUMENT") && <div className="sm:col-span-2">{field("whereNow", t("whereNow"), { help: t("whereNowHelp") })}</div>}
            </div>

            <div className="mt-7 space-y-3">
              <span className="block text-sm font-semibold text-ink">{t("photos")}{kind === "PHOTO" && <span className="text-[#FF7800]"> *</span>}</span>
              {photos.length < MAX_PHOTOS && (
                <label
                  onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                  onDragLeave={() => setDrag(false)}
                  onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}
                  className={cn("flex cursor-pointer flex-col items-center gap-3 rounded-3xl border-2 border-dashed px-6 py-9 text-center transition", drag ? "scale-[1.01] border-[#FF7800] bg-[#FFF3E8]" : "border-[#2D13EA]/30 bg-[#EEEBFF]/30 hover:border-[#2D13EA] hover:bg-[#EEEBFF]/60")}>
                  <motion.span animate={busy ? { rotate: 360 } : { y: [0, -5, 0] }} transition={busy ? { repeat: Infinity, duration: 1, ease: "linear" } : { repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
                    className="grid size-14 place-items-center rounded-2xl bg-white text-[#2D13EA] shadow-md">
                    <UploadCloud className="size-7" aria-hidden="true" />
                  </motion.span>
                  <span className="text-base font-bold text-ink">{busy ? t("preparing") : t("dropTitle")}</span>
                  <span className="text-sm text-muted">{t("photosHelp", { n: MAX_PHOTOS })}</span>
                  <input ref={fileRef} type="file" name="photos" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple className="sr-only" onChange={(e) => addFiles(e.target.files)} />
                </label>
              )}
              {photos.length > 0 && (
                <ul className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                  {photos.map((p, i) => (
                    <motion.li key={p.url} layout initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35, ease: EASE }}
                      className="group relative aspect-square overflow-hidden rounded-2xl bg-canvas ring-1 ring-line">
                      {/* eslint-disable-next-line @next/next/no-img-element -- local preview (blob URL) */}
                      <img src={p.url} alt="" className="size-full object-cover" />
                      {i === 0 && <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 px-2 pb-1.5 pt-4 text-[11px] font-bold text-white">{t("cover")}</span>}
                      <button type="button" onClick={() => removePhoto(i)} aria-label={t("removePhoto")} className="absolute end-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-red-600"><X className="size-4" /></button>
                    </motion.li>
                  ))}
                </ul>
              )}
              {err("photos") && <p className="text-xs font-medium text-red-600">{err("photos")}</p>}
            </div>
          </>
        ))}

        {/* Step 3: about you */}
        {pane(2, (
          <>
            {heading(t("aboutYou"), t("aboutYouSub"))}
            <div className="grid gap-5 sm:grid-cols-2">
              {field("name", t("name"), { required: true, minLength: 2, ac: "name", value: f.name, onChange: set("name") })}
              {field("employeeNo", t("employeeNo"), { required: true, minLength: 2, ltr: true })}
              {field("department", t("department"), { ac: "organization-title" })}
              {field("phone", t("phone"), { required: true, type: "tel", ltr: true, ac: "tel", help: t("phoneHelp") })}
              <div className="sm:col-span-2">{field("email", t("email"), { type: "email", ltr: true, ac: "email" })}</div>
            </div>
            <div aria-hidden="true" className="hidden"><input name="website" tabIndex={-1} autoComplete="off" /></div>
            <div className="mt-6 space-y-3">
              {toggle("creditName", "credit", t("creditName"))}
              {toggle("consent", "consent", t("consent"), true)}
            </div>
            <div className="mt-8 lg:hidden">
              <p className="mb-3 text-sm font-semibold text-muted">{t("previewHeading")}</p>
              <PreviewCard {...preview} />
            </div>
          </>
        ))}

        {(stepError || (state.message && !state.ok)) && (
          <motion.p role="alert" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {stepError || t(state.message!)}
          </motion.p>
        )}

        {/* Navigation */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
          {step > 0 ? (
            <button type="button" onClick={() => go(step - 1)} className="inline-flex min-h-12 items-center gap-2 rounded-full px-5 font-semibold text-muted transition hover:bg-canvas hover:text-ink">
              <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" />{t("back")}
            </button>
          ) : (
            <span className="text-xs text-muted">{t("stepOf", { n: 1, total: 3, name: steps[0].label })}</span>
          )}
          <motion.button type="submit" disabled={pending || busy} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}
            className={cn("inline-flex min-h-12 items-center gap-2 rounded-full px-7 font-bold text-white shadow-lg transition disabled:opacity-60", step < 2 ? "bg-[#2D13EA] shadow-[#2D13EA]/30 hover:bg-[#2410C4]" : "bg-gradient-to-r from-[#FF7800] to-[#FF9A3D] shadow-[#FF7800]/35")}>
            {step < 2 ? (
              <>{t("next")}<ArrowLeft className="size-4 ltr:-scale-x-100" aria-hidden="true" /></>
            ) : (
              <><Send className="size-4 rtl:-scale-x-100" aria-hidden="true" />{pending ? t("sending") : t("submit")}</>
            )}
          </motion.button>
        </div>
      </form>

      <aside className="hidden space-y-5 lg:sticky lg:top-24 lg:block">
        <p className="inline-flex items-center gap-2 rounded-full bg-surface px-4 py-1.5 text-sm font-semibold text-ink shadow-md ring-1 ring-line"><Sparkles className="size-4 text-[#FF7800]" aria-hidden="true" />{t("previewHeading")}</p>
        <PreviewCard {...preview} />
        <div className="rounded-[24px] bg-surface p-5 ring-1 ring-line">
          <p className="flex items-center gap-2 font-bold text-ink"><Camera className="size-5 text-[#FF7800]" aria-hidden="true" />{t("tipsTitle")}</p>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {[t("tip1"), t("tip2"), t("tip3")].map((x) => (
              <li key={x} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden="true" />{x}</li>
            ))}
          </ul>
        </div>
        <div className="flex gap-3 rounded-[24px] bg-[#121018] p-5 text-white">
          <ShieldCheck className="size-6 shrink-0 text-[#40E2D2]" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-white/80">{t("privacy")}</p>
        </div>
      </aside>
    </div>
  );
}
