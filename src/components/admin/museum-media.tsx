"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowDown, ArrowUp, Check, Film, ImageOff, Link2, Trash2, Upload } from "lucide-react";
import {
  addMuseumPhotosAction, moveMuseumPhotoAction, removeMuseumPhotoAction, removeMuseumVideoAction, setMuseumVideoAction, updateMuseumPhotoAction,
} from "@/features/museum/actions";
import type { FormState } from "@/features/admin/schemas";
import { btnDanger, btnSecondary, inputCls } from "./ui";
import { cn } from "@/lib/utils";

type Photo = { id: string; url: string; width: number; height: number; captionAr: string; captionEn: string };

function FilePick({ id, name, accept, multiple, label }: { id: string; name: string; accept: string; multiple?: boolean; label: string }) {
  const t = useTranslations("MuseumAdmin");
  const [names, setNames] = useState<string | null>(null);
  return (
    <label htmlFor={id} className={cn(inputCls, "flex cursor-pointer items-center gap-3 focus-within:border-teal focus-within:ring-4 focus-within:ring-teal/10")}>
      <span className="shrink-0 rounded-full bg-teal-light px-3 py-1 text-xs font-semibold text-navy">{label}</span>
      <span className="truncate text-muted">{names ?? t("noFile")}</span>
      <input id={id} name={name} type="file" accept={accept} multiple={multiple} className="sr-only" onChange={(e) => setNames(Array.from(e.target.files ?? []).map((f) => f.name).join("، ") || null)} />
    </label>
  );
}

function PhotoRow({ p, first, last }: { p: Photo; first: boolean; last: boolean }) {
  const t = useTranslations("MuseumAdmin");
  const [pending, start] = useTransition();
  const [ar, setAr] = useState(p.captionAr);
  const [en, setEn] = useState(p.captionEn);
  const [ok, setOk] = useState(false);
  const dirty = ar !== p.captionAr || en !== p.captionEn;
  return (
    <li className="flex gap-3 rounded-xl border border-line p-2">
      <div className="relative grid size-24 shrink-0 place-items-center overflow-hidden rounded-lg bg-canvas">
        <Image src={p.url} alt="" width={p.width} height={p.height} className="max-h-24 w-auto object-contain" />
        {first && <span className="absolute start-1 top-1 rounded bg-navy px-1.5 text-[10px] font-bold text-white">{t("mainPhoto")}</span>}
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        <input aria-label={t("captionAr")} placeholder={t("captionAr")} value={ar} onChange={(e) => { setAr(e.target.value); setOk(false); }} dir="rtl" className={cn(inputCls, "py-1.5 text-xs")} />
        <input aria-label={t("captionEn")} placeholder={t("captionEn")} value={en} onChange={(e) => { setEn(e.target.value); setOk(false); }} dir="ltr" className={cn(inputCls, "py-1.5 text-xs")} />
        <div className="flex flex-wrap items-center gap-1">
          {dirty && (
            <button type="button" disabled={pending} onClick={() => start(async () => { const r = await updateMuseumPhotoAction(p.id, { captionAr: ar, captionEn: en }); setOk(r.ok); })} className="rounded-full bg-navy px-3 py-1 text-xs font-semibold text-white">{t("saveCaption")}</button>
          )}
          {ok && !dirty && <Check className="size-4 text-emerald-700" aria-label={t("saved")} />}
          <button type="button" disabled={pending || first} onClick={() => start(async () => { await moveMuseumPhotoAction(p.id, -1); })} aria-label={t("moveUp")} title={t("moveUp")} className="rounded-full border border-line p-1.5 text-navy disabled:opacity-30"><ArrowUp className="size-3.5" /></button>
          <button type="button" disabled={pending || last} onClick={() => start(async () => { await moveMuseumPhotoAction(p.id, 1); })} aria-label={t("moveDown")} title={t("moveDown")} className="rounded-full border border-line p-1.5 text-navy disabled:opacity-30"><ArrowDown className="size-3.5" /></button>
          <button type="button" disabled={pending} onClick={() => { if (window.confirm(t("confirmRemovePhoto"))) start(async () => { await removeMuseumPhotoAction(p.id); }); }} aria-label={t("removePhoto")} title={t("removePhoto")} className="ms-auto rounded-full border border-red-200 p-1.5 text-red-700"><Trash2 className="size-3.5" /></button>
        </div>
      </div>
    </li>
  );
}

export function MuseumPhotos({ id, photos }: { id: string; photos: Photo[] }) {
  const t = useTranslations("MuseumAdmin");
  const [state, action, pending] = useActionState<FormState, FormData>(addMuseumPhotosAction, { ok: false });
  const [formKey, setFormKey] = useState(0);
  useEffect(() => { if (state.ok && state.at) setFormKey((k) => k + 1); }, [state.ok, state.at]);
  return (
    <div className="space-y-4">
      {photos.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-muted"><ImageOff className="size-5" />{t("noPhotos")}</p>
      ) : (
        <ul className="space-y-2">{photos.map((p, i) => <PhotoRow key={p.id} p={p} first={i === 0} last={i === photos.length - 1} />)}</ul>
      )}
      <form key={formKey} action={action} className="space-y-2">
        <input type="hidden" name="id" value={id} />
        <FilePick id="museum-files" name="files" accept="image/jpeg,image/png,image/webp" multiple label={t("choosePhotos")} />
        <p className="text-xs text-muted">{t("photosHelp")}</p>
        <button type="submit" disabled={pending} className={btnSecondary}><Upload className="size-4" />{pending ? t("uploading") : t("addPhotos")}</button>
        {state.message && <p role="status" className={cn("text-sm", state.ok ? "text-emerald-700" : "text-red-600")}>{t(state.ok ? "saved" : `err_${state.message}`)}</p>}
      </form>
    </div>
  );
}

export function MuseumVideo({ id, videoUrl }: { id: string; videoUrl: string | null }) {
  const t = useTranslations("MuseumAdmin");
  const [state, action, pending] = useActionState<FormState, FormData>(setMuseumVideoAction, { ok: false });
  const [busy, start] = useTransition();
  const isYoutube = !!videoUrl && /youtu\.?be/.test(videoUrl);
  return (
    <div className="space-y-4">
      {videoUrl ? (
        <div className="space-y-2">
          {isYoutube ? (
            <p className="flex items-center gap-2 break-all text-sm text-navy" dir="ltr"><Link2 className="size-4 shrink-0" />{videoUrl}</p>
          ) : (
            <video src={videoUrl} controls preload="metadata" className="w-full rounded-xl bg-black" />
          )}
          <button type="button" disabled={busy} onClick={() => { if (window.confirm(t("confirmRemoveVideo"))) start(async () => { await removeMuseumVideoAction(id); }); }} className={btnDanger}>
            <Trash2 className="size-4" />{t("removeVideo")}
          </button>
        </div>
      ) : (
        <p className="flex items-center gap-2 text-sm text-muted"><Film className="size-5" />{t("noVideo")}</p>
      )}
      <form action={action} className="space-y-2">
        <input type="hidden" name="id" value={id} />
        <FilePick id="museum-video" name="file" accept="video/mp4,video/webm" label={t("chooseVideo")} />
        <p className="text-xs text-muted">{t("videoHelp")}</p>
        <p className="text-center text-xs font-semibold text-muted">{t("or")}</p>
        <input name="link" type="url" dir="ltr" placeholder="https://www.youtube.com/watch?v=…" aria-label={t("videoLink")} className={inputCls} />
        <button type="submit" disabled={pending} className={btnSecondary}><Upload className="size-4" />{pending ? t("uploading") : videoUrl ? t("replaceVideo") : t("setVideo")}</button>
        {state.message && <p role="status" className={cn("text-sm", state.ok ? "text-emerald-700" : "text-red-600")}>{t(state.ok ? "saved" : `err_${state.message}`)}</p>}
      </form>
    </div>
  );
}
