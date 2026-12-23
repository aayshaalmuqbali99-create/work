"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Download, FileText, Mail, Play, Sheet as SheetIcon, X } from "lucide-react";
import { fmtSize, type FileView } from "@/lib/types";
import { Modal } from "./modal";

export const src = (f: FileView) => `/api/files/${f.id}`;
export type Shown = FileView | { embed: string; name: string };
const Ctx = createContext<(items: Shown[], index?: number) => void>(() => {});
export const useViewer = () => useContext(Ctx);

/** Turns a shared video link into its player address, when the service allows embedding. */
export function embedUrl(u: string): string | null {
  const yt = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/.exec(u);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vm = /vimeo\.com\/(?:video\/)?(\d+)/.exec(u);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  const ms = /web\.microsoftstream\.com\/(?:video|embed\/video)\/([\w-]+)/.exec(u);
  return ms ? `https://web.microsoftstream.com/embed/video/${ms[1]}` : null;
}

/** Full-screen viewer for every kind of evidence. */
export function ViewerProvider({ children }: { children: React.ReactNode }) {
  const [state, set] = useState<{ items: Shown[]; i: number } | null>(null);
  const open = useCallback((items: Shown[], i = 0) => { if (items.length) set({ items, i }); }, []);
  const step = useCallback((d: number) => set((s) => s && { ...s, i: (s.i + d + s.items.length) % s.items.length }), []);
  const item = state?.items[state.i];
  const many = (state?.items.length ?? 0) > 1;
  return (
    <Ctx.Provider value={open}>
      {children}
      <Modal open={!!state} onClose={() => set(null)} label="File viewer" className="bg-navy">
        {item && (
          <div className="flex h-full flex-col text-white" onKeyDown={(e) => { if ((e.target as HTMLElement).tagName === "VIDEO") return; if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}>
            <div className="flex items-center gap-2 px-4 py-3 sm:px-6">
              <p className="min-w-0 flex-1 truncate font-semibold" dir="auto">{("caption" in item && item.caption) || item.name}</p>
              {many && <span className="text-sm text-white/75 tabular-nums">{state!.i + 1} of {state!.items.length}</span>}
              {"id" in item && <a className="icon-btn text-white hover:bg-white/15" href={`${src(item)}?download=1`} aria-label="Download"><Download size={20} /></a>}
              <button autoFocus className="icon-btn text-white hover:bg-white/15" onClick={() => set(null)} aria-label="Close"><X size={22} /></button>
            </div>
            <div className="relative min-h-0 flex-1">
              <AnimatePresence mode="wait">
                <motion.div key={state!.i} className="absolute inset-0 px-4 pb-6 sm:px-16" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}><Show item={item} /></motion.div>
              </AnimatePresence>
              {many && <>
                <button className="icon-btn absolute top-1/2 left-1 -translate-y-1/2 bg-navy text-white hover:bg-white/15" onClick={() => step(-1)} aria-label="Previous"><ChevronLeft /></button>
                <button className="icon-btn absolute top-1/2 right-1 -translate-y-1/2 bg-navy text-white hover:bg-white/15" onClick={() => step(1)} aria-label="Next"><ChevronRight /></button>
              </>}
            </div>
          </div>
        )}
      </Modal>
    </Ctx.Provider>
  );
}

function Show({ item }: { item: Shown }) {
  if ("embed" in item) return <iframe className="size-full bg-black" src={item.embed} title={item.name} allow="fullscreen; picture-in-picture" />;
  if (item.kind === "image") return <img className="size-full object-contain" src={src(item)} alt={item.caption || item.name} />;
  if (item.kind === "video") return <video className="size-full" src={src(item)} controls autoPlay playsInline />;
  if (item.kind === "pdf") return <iframe className="size-full bg-white" src={src(item)} title={item.name} />;
  if (item.kind === "sheet") return <SheetPreview file={item} />;
  return (
    <div className="grid h-full place-items-center text-center">
      <div><FileText size={48} className="mx-auto mb-4 text-orange" /><p className="mb-6 text-lg">This file opens in its own application.</p><a className="btn-hot" href={`${src(item)}?download=1`}><Download size={18} />Download {fmtSize(item.size)}</a></div>
    </div>
  );
}
function SheetPreview({ file }: { file: FileView }) {
  const [s, set] = useState<{ sheets?: { name: string; rows: string[][] }[]; error?: string }>({});
  const [tab, setTab] = useState(0);
  useEffect(() => { fetch(`${src(file)}?sheet=1`).then((r) => r.json()).then(set, () => set({ error: "The preview could not load. Check your connection." })); }, [file]);
  if (s.error) return <div className="grid h-full place-items-center text-center"><div><p className="mb-6 text-lg">{s.error}</p><a className="btn-hot" href={`${src(file)}?download=1`}><Download size={18} />Download</a></div></div>;
  if (!s.sheets) return <p className="grid h-full place-items-center">Opening spreadsheet…</p>;
  return (
    <div className="flex h-full flex-col bg-white text-navy">
      <div className="flex gap-1 overflow-x-auto border-b border-line p-2">{s.sheets.map((x, i) => <button key={i} onClick={() => setTab(i)} aria-pressed={i === tab} className={`btn-sm shrink-0 font-semibold ${i === tab ? "bg-navy text-white" : "hover:bg-mist"}`}>{x.name}</button>)}</div>
      <div className="min-h-0 flex-1 overflow-auto"><table className="text-sm"><tbody>{s.sheets[tab]?.rows.map((r, i) => <tr key={i} className={i ? "" : "bg-mist font-semibold"}>{r.map((c, j) => <td key={j} dir="auto" className="max-w-80 truncate border border-line px-3 py-1.5">{c}</td>)}</tr>)}</tbody></table></div>
      <p className="border-t border-line px-3 py-2 text-xs text-slate">Preview of the first 200 rows. Download the file for everything.</p>
    </div>
  );
}

export function FileIcon({ f, size = 22 }: { f: FileView; size?: number }) {
  if (f.kind === "sheet") return <SheetIcon size={size} />;
  if (f.kind === "video") return <Play size={size} />;
  return /\.(eml|msg)$/i.test(f.name) ? <Mail size={size} /> : <FileText size={size} />;
}

/** Photographs in even rows that keep their own proportions; videos and documents alongside. */
export function Gallery({ files, className = "" }: { files: FileView[]; className?: string }) {
  const open = useViewer();
  const media = files.filter((f) => f.kind === "image" || f.kind === "video");
  const docs = files.filter((f) => f.kind !== "image" && f.kind !== "video");
  return (
    <div className={className}>
      {!!media.length && (
        <div className="flex flex-wrap gap-2 after:grow-[99] after:content-['']">
          {media.map((f, i) => {
            const ratio = f.width && f.height ? Math.min(2.2, Math.max(0.66, f.width / f.height)) : 16 / 9;
            return (
              <button key={f.id} onClick={() => open(media, i)} className="group relative h-44 cursor-pointer overflow-hidden bg-navy sm:h-64" style={{ flexGrow: ratio, flexBasis: `${ratio * 13}rem` }} aria-label={`Open ${f.caption || f.name}`}>
                {f.kind === "image" ? <img src={src(f)} alt="" loading="lazy" className="size-full object-cover transition-transform duration-700 ease-glide group-hover:scale-[1.04]" /> : <VideoThumb f={f} />}
                {f.caption && <span dir="auto" className="absolute inset-x-0 bottom-0 bg-navy/80 px-3 py-2 text-left text-sm text-white">{f.caption}</span>}
              </button>
            );
          })}
        </div>
      )}
      {!!docs.length && (
        <ul className={`divide-y divide-line border-y border-line ${media.length ? "mt-6" : ""}`}>
          {docs.map((f, i) => (
            <li key={f.id}><button onClick={() => open(docs, i)} className="flex w-full cursor-pointer items-center gap-4 py-3.5 text-left hover:bg-mist">
              <span className="text-blue"><FileIcon f={f} /></span><span className="min-w-0 flex-1 truncate font-semibold" dir="auto">{f.caption || f.name}</span><span className="text-sm text-slate">{fmtSize(f.size)}</span>
            </button></li>
          ))}
        </ul>
      )}
    </div>
  );
}
export function VideoThumb({ f }: { f: FileView }) {
  return <>
    <video src={`${src(f)}#t=0.5`} preload="metadata" muted playsInline tabIndex={-1} className="size-full object-cover opacity-85" />
    <span className="absolute inset-0 grid place-items-center"><span className="grid size-16 rotate-45 place-items-center bg-orange transition-transform duration-300 group-hover:scale-110"><Play className="-rotate-45 fill-navy text-navy" size={24} /></span></span>
  </>;
}

export function BeforeAfter({ before, after }: { before: FileView; after: FileView }) {
  const [x, setX] = useState(50);
  return (
    <figure>
      <div className="relative overflow-hidden bg-mist select-none" style={{ aspectRatio: `${after.width ?? 16}/${after.height ?? 9}` }}>
        <img src={src(after)} alt="After editing" className="absolute inset-0 size-full object-cover" />
        <img src={src(before)} alt="Before editing" className="absolute inset-0 size-full object-cover" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }} />
        <span className="absolute inset-y-0 w-0.5 bg-white" style={{ left: `${x}%` }}><span className="absolute top-1/2 left-1/2 size-8 -translate-1/2 rotate-45 border-2 border-white bg-orange" /></span>
        <span className="absolute bottom-3 left-3 bg-navy px-2 py-1 text-sm font-semibold text-white">Before</span><span className="absolute right-3 bottom-3 bg-navy px-2 py-1 text-sm font-semibold text-white">After</span>
        <input type="range" min={0} max={100} value={x} onChange={(e) => setX(+e.target.value)} aria-label="Compare before and after" className="absolute inset-0 size-full cursor-ew-resize opacity-0" />
      </div>
      {after.caption && <figcaption className="mt-2 text-sm text-slate" dir="auto">{after.caption}</figcaption>}
    </figure>
  );
}
