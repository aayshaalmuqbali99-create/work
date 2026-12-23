"use client";
import Link from "next/link";
import { ArrowRight, ExternalLink, Images, Play } from "lucide-react";
import { embedUrl, src, useViewer, type Shown } from "@/components/ui/viewer";
import { slot } from "@/lib/present";
import { str, type Rec } from "@/lib/types";

/** Laptop and phone drawn around real screenshots; an empty screen says so. */
export function Devices({ r, dark = false }: { r: Rec; dark?: boolean }) {
  const open = useViewer();
  const wide = slot(r, "screenshot"), tall = slot(r, "mobile");
  const Screen = ({ f, list }: { f?: Rec["files"][number]; list: Rec["files"] }) => f ? <button onClick={() => open(list, 0)} className="block size-full cursor-pointer" aria-label={`Open screenshots of ${r.title}`}><img src={src(f)} alt="" className="size-full object-cover object-top" /></button> : null;
  return (
    <div className="relative pr-[7%] pb-[5%]">
      <div className={`border-[0.6rem] sm:border-[0.8rem] ${dark ? "border-[#2a3b78]" : "border-navy"} rounded-t-xl bg-white`}><div className="aspect-[16/10] overflow-hidden bg-mist">{wide[0] ? <Screen f={wide[0]} list={wide} /> : <span className="grid size-full place-items-center p-6 text-center text-slate">Platform screenshot to be added</span>}</div></div>
      <div className={`relative -mx-[4%] h-3 rounded-b-xl sm:h-4 ${dark ? "bg-[#c9d0e6]" : "bg-[#b9c1d8]"}`}><span className="absolute top-0 left-1/2 h-1.5 w-1/6 -translate-x-1/2 rounded-b bg-slate/50" /></div>
      <div className={`absolute right-0 bottom-0 w-[21%] rounded-[clamp(0.7rem,1.6vw,1.4rem)] border-[clamp(3px,0.5vw,7px)] bg-white shadow-2xl ${dark ? "border-[#46589c]" : "border-navy"}`}><div className="aspect-[9/19] overflow-hidden rounded-[clamp(0.45rem,1.1vw,1rem)] bg-mist">{tall[0] ? <Screen f={tall[0]} list={tall} /> : <span className="grid size-full place-items-center p-1 text-center text-[0.65rem] leading-tight text-slate sm:text-xs">Mobile view to be added</span>}</div></div>
    </div>
  );
}

export function PlatformButtons({ r, explore = true, dark = false }: { r: Rec; explore?: boolean; dark?: boolean }) {
  const open = useViewer();
  const shots = slot(r, "screenshot", "mobile"), videos = slot(r, "video");
  const demo = str(r.data, "demoUrl"), url = str(r.data, "url"), embed = demo ? embedUrl(demo) : null;
  const line = dark ? "btn-dark" : "btn-line";
  const play: Shown[] = [...videos, ...(embed ? [{ embed, name: `${r.title} demonstration` }] : [])];
  return (
    <div className="flex flex-wrap gap-2.5">
      {url && <a className="btn-hot" href={url} target="_blank" rel="noopener noreferrer">Launch Platform<ExternalLink size={17} /></a>}
      {!!play.length && <button className={line} onClick={() => open(play)}><Play size={16} className="fill-current" />Watch Demo</button>}
      {!play.length && demo && <a className={line} href={demo} target="_blank" rel="noopener noreferrer"><Play size={16} className="fill-current" />Watch Demo</a>}
      {!!shots.length && <button className={line} onClick={() => open(shots)}><Images size={17} />View Screenshots</button>}
      {explore && <Link className={dark ? "btn-dark" : "btn-main"} href={`/projects/${r.id}`}>Explore Project<ArrowRight size={17} /></Link>}
    </div>
  );
}
