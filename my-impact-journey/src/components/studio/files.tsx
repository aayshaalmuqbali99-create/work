"use client";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Trash2, Upload } from "lucide-react";
import { approveAllFiles, deleteFile, moveFile, updateFile } from "@/app/actions";
import { FileIcon, src, useViewer } from "@/components/ui/viewer";
import { TYPES, applies, fmtSize, type Data, type FileAccess, type FileView, type Rec, type Slot } from "@/lib/types";

type Job = { id: number; name: string; pct: number; error?: string };
const ACCEPT = { image: "image/jpeg,image/png,image/webp,image/gif,image/avif", video: "video/mp4,video/webm,video/quicktime", any: "image/*,video/mp4,video/webm,application/pdf,.xlsx,.xls,.csv,.docx,.doc,.pptx,.ppt,.eml,.msg,.txt" };

function send(method: string, url: string, file: File, onPct: (n: number) => void) {
  return new Promise<{ ok: boolean; body: string }>((ok, bad) => {
    const x = new XMLHttpRequest();
    x.open(method, url);
    x.upload.onprogress = (e) => e.lengthComputable && onPct(Math.round((e.loaded / e.total) * 100));
    x.onload = () => ok({ ok: x.status < 300, body: x.responseText });
    x.onerror = () => bad(new Error("The connection was interrupted. Try again."));
    x.send(file);
  });
}
const errorOf = (body: string) => { try { return (JSON.parse(body) as { error?: string }).error; } catch { return undefined; } };
async function upload(file: File, recordId: string, slot: string, access: FileAccess, onPct: (n: number) => void) {
  const meta = { name: file.name, recordId, slot, access };
  const post = async (url: string, body: unknown) => { const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error ?? "The upload was refused. Try again."); return j; };
  const start = await post("/api/files", { ...meta, size: file.size });
  if (start.mode === "direct") {
    const r = await send("PUT", start.url, file, onPct);
    if (!r.ok) throw new Error("The file storage refused the upload. Check the bucket's CORS settings (see the setup guide).");
    await post("/api/files/complete", { ...meta, key: start.key });
  } else {
    const r = await send("PUT", `/api/files?${new URLSearchParams(meta)}`, file, onPct);
    if (!r.ok) throw new Error(errorOf(r.body) ?? "The upload failed. Try again.");
  }
}

export function Files({ rec, data, local }: { rec: Rec; data: Data; local: boolean }) {
  const [access, setAccess] = useState<FileAccess>("private");
  const [, go] = useTransition();
  const waiting = rec.files.filter((f) => f.access === "private").length;
  return (
    <section id="files" className="mt-16">
      <h2 className="border-b-2 border-navy pb-2 text-xl font-bold tracking-normal">Files</h2>
      <div className="mt-5 flex flex-wrap items-end gap-x-6 gap-y-3"><label><span className="label">New uploads are</span><select className="input !w-auto" value={access} onChange={(e) => setAccess(e.target.value as FileAccess)}><AccessOptions local={local} /></select></label>{!!waiting && <button className="btn-line" onClick={() => go(() => approveAllFiles(rec.id))}>Approve {waiting} private {waiting === 1 ? "file" : "files"} for managers</button>}</div>
      <p className="mt-3 max-w-[70ch] text-sm text-slate">Private files are seen only by you. {local ? "“This computer only” files appear in presentations here but never on the online platform." : "For highly confidential files, use the platform on your own computer and mark them “This computer only”."}</p>
      {TYPES[rec.type].slots.filter((s) => applies(s.when, data)).map((s) => <SlotBox key={s.key} slot={s} rec={rec} access={access} local={local} />)}
    </section>
  );
}
const AccessOptions = ({ local, current }: { local: boolean; current?: FileAccess }) => <><option value="private">Private (only me)</option><option value="manager">Approved for managers</option>{(local || current === "local") && <option value="local">This computer only</option>}</>;

function SlotBox({ slot, rec, access, local }: { slot: Slot; rec: Rec; access: FileAccess; local: boolean }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const seq = useRef(0);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [over, setOver] = useState(false);
  const files = rec.files.filter((f) => f.slot === slot.key);
  const add = async (picked: File[]) => {
    const batch = picked.map((file) => ({ file, id: ++seq.current }));
    setJobs((j) => [...j.filter((x) => !x.error), ...batch.map((b) => ({ id: b.id, name: b.file.name, pct: 0 }))]);
    for (const { file, id } of batch) {
      const set = (p: Partial<Job>) => setJobs((j) => j.map((x) => (x.id === id ? { ...x, ...p } : x)));
      try { await upload(file, rec.id, slot.key, access, (pct) => set({ pct })); setJobs((j) => j.filter((x) => x.id !== id)); router.refresh(); }
      catch (e) { set({ error: e instanceof Error ? e.message : "The upload failed." }); }
    }
  };
  return (
    <div className="mt-8" data-slot={slot.key}>
      <h3 className="mb-3 text-lg">{slot.label}</h3>
      <div onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); void add([...e.dataTransfer.files]); }} className={`border border-dashed p-4 ${over ? "border-blue bg-mist" : "border-slate/50"}`}>
        {!!files.length && <ul className="mb-4 divide-y divide-line">{files.map((f, i) => <FileRow key={f.id} f={f} all={files} i={i} local={local} />)}</ul>}
        {jobs.map((j) => <div key={j.id} role="status" className={`mb-2 px-3 py-2 text-[0.95rem] ${j.error ? "bg-bad/5 text-bad" : "bg-mist"}`}><span className="font-semibold">{j.name}</span>{": "}{j.error ?? (j.pct < 100 ? `${j.pct}%` : "Checking and preparing…")}{!j.error && <span className="mt-1 block h-1 bg-line"><span className="block h-1 bg-navy transition-[width]" style={{ width: `${j.pct}%` }} /></span>}</div>)}
        <div className="flex flex-wrap items-center gap-4"><button type="button" className="btn-line btn-sm" onClick={() => input.current?.click()}><Upload size={16} />Upload</button><span className="hidden text-[0.95rem] text-slate sm:inline">or drop files here</span></div>
        <input ref={input} type="file" multiple hidden accept={ACCEPT[slot.accept]} aria-label={`Upload ${slot.label}`} onChange={(e) => { void add([...(e.target.files ?? [])]); e.target.value = ""; }} />
      </div>
    </div>
  );
}
function FileRow({ f, all, i, local }: { f: FileView; all: FileView[]; i: number; local: boolean }) {
  const open = useViewer();
  const [busy, go] = useTransition();
  const [caption, setCaption] = useState(f.caption);
  const [error, setError] = useState("");
  return (
    <li className="flex flex-wrap items-center gap-3 py-3" aria-busy={busy}>
      <button type="button" onClick={() => open(all, i)} aria-label={`Open ${f.name}`} className="grid h-16 w-24 shrink-0 cursor-pointer place-items-center overflow-hidden bg-mist text-blue">{f.kind === "image" ? <img src={src(f)} alt="" loading="lazy" className="size-full object-cover" /> : <FileIcon f={f} />}</button>
      <label className="min-w-52 flex-1"><span className="block truncate text-sm text-slate">{f.name}, {fmtSize(f.size)}</span><input className="input !py-1.5" dir="auto" placeholder="Caption" aria-label={`Caption for ${f.name}`} value={caption} maxLength={500} onChange={(e) => setCaption(e.target.value)} onBlur={() => caption !== f.caption && go(async () => { await updateFile(f.id, { caption }); })} /></label>
      <select className={`input !w-auto !py-2 text-[0.95rem] ${f.access === "manager" ? "!border-good/50" : ""}`} aria-label={`Who can see ${f.name}`} value={f.access} disabled={busy} onChange={(e) => { const access = e.target.value as FileAccess; go(async () => setError((await updateFile(f.id, { access })).error ?? "")); }}><AccessOptions local={local} current={f.access} /></select>
      <span className="flex"><button type="button" className="icon-btn" disabled={!i || busy} onClick={() => go(() => moveFile(f.id, -1))} aria-label={`Move ${f.name} up`}><ArrowUp size={17} /></button><button type="button" className="icon-btn" disabled={i === all.length - 1 || busy} onClick={() => go(() => moveFile(f.id, 1))} aria-label={`Move ${f.name} down`}><ArrowDown size={17} /></button><button type="button" className="icon-btn text-bad" disabled={busy} onClick={() => window.confirm(`Delete “${f.name}”? This can't be undone.`) && go(() => deleteFile(f.id))} aria-label={`Delete ${f.name}`}><Trash2 size={17} /></button></span>
      {error && <p className="w-full text-sm text-bad">{error}</p>}
    </li>
  );
}
