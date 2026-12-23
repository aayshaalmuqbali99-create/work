"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { HeroArt } from "@/components/site/hero-art";
import { Devices, PlatformButtons } from "@/components/site/platform";
import { Process } from "@/components/site/process";
import { Counter, Diamond, ProgressLine } from "@/components/ui/motion";
import { VideoThumb, src, useViewer } from "@/components/ui/viewer";
import { cover, isPlatform, related } from "@/lib/present";
import { DONE_STATUS, QUARTERS, QUARTER_MONTHS, fmtDate, keepName, list, num, rows, str, type FileView, type Rec } from "@/lib/types";
import type { Slide } from "@/lib/slides";
import { ofYear } from "@/lib/stats";
import type { DeckProps } from "./deck";

type P = { s: Slide; p: DeckProps; byId: Map<string, Rec>; go: (n: number) => void };
const pad = "flex min-h-full flex-col px-[6vw] pt-[8vh] pb-[4vh]";
const H1 = "font-display font-extrabold tracking-[-0.03em] text-[clamp(2.4rem,min(6.4vw,11vh),7rem)] leading-[0.98] text-balance";
const H2 = "font-display font-extrabold tracking-[-0.025em] text-[clamp(2rem,min(4.4vw,8vh),4.6rem)] leading-[1.02] text-balance";
const BODY = "text-[clamp(1.05rem,min(1.6vw,2.8vh),1.75rem)] leading-snug";
const Up = ({ children, d = 0, className = "" }: { children: React.ReactNode; d?: number; className?: string }) => <motion.div className={className} initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + d }}>{children}</motion.div>;
const Point = ({ children, d }: { children: string; d: number }) => <motion.li initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + d * 0.12 }} className="flex gap-4" dir="auto"><span className="mt-[0.5em] size-2.5 shrink-0 rotate-45 bg-orange" />{children}</motion.li>;

export function darkSlide(s: Slide, byId: Map<string, Rec>) {
  if (s.kind === "area") return str(byId.get(s.rec!)?.data ?? {}, "kind") !== "Recognition";
  return ["areas", "next", "close"].includes(s.kind);
}

export function SlideBody({ s, p, byId, go }: P) {
  const { copy, year, records } = p, n = year.year;
  const of = (t: Rec["type"]) => ofYear(records, n, t);
  switch (s.kind) {
    case "open":
      return <div className="grid min-h-full items-center gap-4 px-[6vw] pt-[6vh] lg:grid-cols-[1.3fr_1fr]"><div>{<Up className="mb-[7vh]">{p.logo}</Up>}<Up d={0.1}><h1 className={H1 + " max-w-[10ch] !text-[clamp(3rem,min(8.6vw,17vh),10rem)]"} dir="auto">{keepName(copy.name)}</h1></Up><Up d={0.25}><p className={BODY + " mt-[4vh] font-bold"} dir="auto">{copy.role}, {n}</p><p className={BODY + " mt-2 text-slate"} dir="auto">{copy.department}. {copy.tagline}</p></Up></div><div className="relative hidden h-[80vh] lg:block"><HeroArt portrait={p.portrait} name={copy.name} /></div></div>;
    case "numbers": {
      const [lead, ...rest] = p.highlights;
      return <div className={pad + " justify-center"}><div className="grid items-end gap-x-[5vw] gap-y-10 lg:grid-cols-[auto_1fr]"><Up><Counter value={lead.value} suffix={lead.suffix} className="t-num block text-[clamp(6rem,min(23vw,44vh),26rem)]" /><p className={BODY + " mt-[4vh] max-w-[26ch] font-bold"} dir="auto">{lead.label}</p>{year.data.kpiNote && <p className="mt-2 max-w-[46ch] text-slate" dir="auto">{year.data.kpiNote}</p>}</Up><dl>{rest.map((h, i) => <Up key={i} d={0.3 + i * 0.12} className="flex items-baseline gap-6 border-t border-line py-[1.7vh]"><dd className="t-num min-w-[1.7ch] text-[clamp(2.4rem,min(4.4vw,7.6vh),5rem)]"><Counter value={h.value} suffix={h.suffix} /></dd><dt className={BODY} dir="auto">{h.label}</dt></Up>)}</dl></div></div>;
    }
    case "kpis": {
      const kpis = of("kpi"), at = p.slides.findIndex((x) => x.id === "kpis");
      if (!kpis.length) return <div className={pad + " justify-center gap-[5vh]"}><Up><h2 className={H1} dir="auto">{copy.kpisTitle}</h2></Up><Up d={0.2} className="flex items-center gap-6"><span className="size-7 shrink-0 rotate-45 border-2 border-orange" /><p className={BODY} dir="auto">{year.data.kpiEmpty || "No KPIs recorded yet."}</p></Up></div>;
      return <div className={pad + " justify-between gap-[4vh]"}><Up className="flex flex-wrap items-end justify-between gap-8"><h2 className={H1 + " max-w-[12ch]"} dir="auto">{copy.kpisTitle}</h2>{p.result !== null && <div className="text-right"><Counter value={p.result} suffix="%" className="t-num block text-[clamp(4rem,min(13vw,26vh),14rem)]" /><p className="mt-3 font-semibold">Weighted result</p></div>}</Up>
        <div><div className="flex flex-col gap-1.5 sm:flex-row">{kpis.map((k, i) => { const w = num(k.data, "weight"); return <motion.button key={k.id} onClick={() => go(at + 1 + i)} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.12 }} style={{ flexGrow: (w ?? 10) + 14 }} className="flex min-w-0 basis-0 cursor-pointer flex-col items-start justify-start bg-mist p-[1.6vw] text-left transition-colors hover:bg-navy hover:text-white sm:min-h-[27vh]"><span className="t-num block text-[clamp(1.8rem,3.4vw,4rem)]">{w}%</span><span className="mt-[2vh] block text-[clamp(1rem,1.3vw,1.4rem)] leading-snug font-bold" dir="auto">{k.title}</span></motion.button>; })}</div>{year.data.kpiNote && <p className="mt-[2.5vh] text-slate" dir="auto">{year.data.kpiNote}</p>}</div></div>;
    }
    case "kpi": {
      const k = byId.get(s.rec!)!, i = of("kpi").findIndex((x) => x.id === k.id), ach = num(k.data, "achievement"), w = num(k.data, "weight");
      const facts = [str(k.data, "contribution"), ...list(k.data, "results").slice(0, 3)].filter(Boolean);
      return <div className={pad + " justify-center"}><div className="grid gap-x-[6vw] gap-y-10 lg:grid-cols-[1.35fr_1fr]"><div><Up><p className={BODY + " font-bold text-orange-deep"}>KPI {String(i + 1).padStart(2, "0")}</p><h2 className={H2 + " mt-[1.5vh]"} dir="auto">{k.title}</h2></Up><ul className={BODY + " mt-[5vh] space-y-[1.8vh]"}>{rows(k.data, "indicators").map((x, d) => <Point key={d} d={d}>{str(x, "title")}</Point>)}</ul>{!!facts.length && <Up d={0.7}><div className="mt-[4vh] space-y-2 border-l-4 border-navy pl-5 text-[clamp(1rem,1.25vw,1.35rem)]">{facts.map((f, d) => <p key={d} className="line-clamp-4" dir="auto">{f}</p>)}</div></Up>}</div>
        <Up d={0.2} className="self-end">{ach !== null && <><Counter value={ach} suffix="%" className="t-num block text-[clamp(5rem,min(16vw,32vh),17rem)]" /><p className={BODY + " mt-[2.5vh] font-bold"}>Achievement</p><p className="max-w-[40ch] text-slate" dir="auto">{str(k.data, "achievementSource")}</p></>}{w !== null && <p className={BODY + " mt-[4vh] flex items-center gap-4 border-t border-line pt-[2.5vh]"}><b className="t-num text-[clamp(2rem,3.6vw,3.6rem)] text-blue">{w}%</b>of the total KPI weight</p>}</Up></div></div>;
    }
    case "areas": {
      const at = p.slides.findIndex((x) => x.id === "areas");
      return <div className={pad + " justify-between gap-[5vh]"}><Up><h2 className={H1 + " max-w-[10ch] !text-[clamp(3rem,min(9vw,18vh),11rem)]"} dir="auto">{copy.areasTitle}</h2><p className={BODY + " mt-[3vh] text-white/80"} dir="auto">{copy.areasSub}</p></Up><ol className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">{of("area").map((a, i) => <li key={a.id}><Up d={0.25 + i * 0.08}><button onClick={() => go(at + 1 + i)} className={BODY + " flex w-full cursor-pointer items-center justify-between gap-4 border-t border-white/30 py-[2vh] text-left font-bold hover:border-orange"} dir="auto">{a.title}<Diamond size={12} /></button></Up></li>)}</ol></div>;
    }
    case "area": return <Area a={byId.get(s.rec!)!} p={p} byId={byId} />;
    case "behind": {
      const gear = records.filter((r) => r.type === "equipment"), skills = records.filter((r) => r.type === "skill");
      const photos = gear.map((g) => cover(g, byId)).filter((f): f is FileView => !!f);
      return <div className={pad + " justify-center gap-[5vh]"}><Up><h2 className={H1} dir="auto">{copy.behindTitle}</h2><p className={BODY + " mt-[2vh] text-slate"} dir="auto">{copy.behindSub}</p></Up>{!!photos.length && <Photos files={photos} />}<ul className="flex flex-wrap items-center gap-x-[2.4vw] gap-y-[1.6vh]">{skills.map((k, i) => <motion.li key={k.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 + i * 0.07 }} className={`flex items-center gap-[0.9vw] font-display font-bold ${photos.length ? "text-[clamp(1.1rem,1.9vw,2rem)]" : "text-[clamp(1.4rem,min(3.1vw,5.6vh),3.2rem)]"}`} ><Diamond size={11} /><span dir="auto">{k.title}</span></motion.li>)}</ul></div>;
    }
    case "goals":
      return <div className={pad + " justify-center"}><Up><h2 className={H2} dir="auto">{s.title}</h2></Up><ul className="mt-[5vh]">{of(s.type!).slice(0, 7).map((o, i) => <li key={o.id}><Up d={i * 0.1} className="grid items-center gap-x-10 gap-y-2 border-t border-line py-[2vh] md:grid-cols-[1.5fr_1fr_4rem]"><span><b className={BODY + " font-display"} dir="auto">{o.title}</b><span className="block text-slate">{[str(o.data, "kind"), str(o.data, "status"), fmtDate(str(o.data, "due"))].filter(Boolean).join(" · ")}</span></span><ProgressLine value={num(o.data, "progress") ?? 0} label={o.title} /><b className={BODY}>{num(o.data, "progress") ?? 0}%</b></Up></li>)}</ul></div>;
    case "roadmap":
      return <div className={pad + " justify-center"}><Up><h2 className={H2} dir="auto">{s.title}</h2></Up><ol className="mt-[8vh] grid gap-8 md:grid-cols-4 md:gap-0">{QUARTERS.map((q, i) => <li key={q} className="relative border-t border-navy pr-6"><span className="absolute -top-2 left-0 size-4 rotate-45 bg-navy" /><Up d={i * 0.15}><p className="t-num pt-[4vh] text-[clamp(2.4rem,5vw,5rem)]">{q}</p><p className="mt-2 text-slate">{QUARTER_MONTHS[q]}</p><ul className="mt-[3vh] space-y-[1.8vh]">{of("initiative").filter((x) => str(x.data, "quarter") === q).slice(0, 5).map((x) => { const st = str(x.data, "status") || "Planned"; return <li key={x.id} className="flex gap-3"><Diamond size={15} filled={DONE_STATUS.includes(st)} className="mt-1.5 text-slate" /><span><b className="block leading-snug" dir="auto">{x.title}</b><span className="text-slate">{st}</span></span></li>; })}</ul></Up></li>)}</ol></div>;
    case "journal": {
      const e = of("journal").at(-1)!;
      return <div className={pad + " justify-center"}><Up><p className={BODY + " font-bold text-orange-deep"}>{str(e.data, "month")} {n}</p><h2 className={H2 + " mt-3"} dir="auto">{e.title}</h2></Up><ul className={BODY + " mt-[5vh] space-y-[1.8vh]"}>{[...list(e.data, "accomplishments"), ...list(e.data, "milestones")].slice(0, 7).map((x, d) => <Point key={d} d={d}>{x}</Point>)}</ul></div>;
    }
    case "beyond":
      return <div className={pad + " justify-center"}><Up><h2 className={H1} dir="auto">{copy.beyondTitle}</h2></Up><ul className="mt-[5vh] grid gap-x-[4vw] md:grid-cols-2">{of("pillar").map((x, i) => { const ev = (["kpi", "area", "project", "recognition"] as const).flatMap((t) => related(x, byId, t)); return <li key={x.id}><Up d={i * 0.09} className="border-t border-line py-[1.7vh]"><b className={BODY + " font-display"} dir="auto">{x.title}</b>{(str(x.data, "statement") || !!ev.length) && <p className="line-clamp-2 text-slate" dir="auto">{str(x.data, "statement") || ev.map((r) => r.title).join(", ")}</p>}</Up></li>; })}</ul><Up d={0.8}><p className="mt-[3vh] text-slate" dir="auto">{copy.ratingNote}</p></Up></div>;
    case "next": {
      const c = year.data.commitments;
      return <div className={pad + " justify-center"}><Up>{p.next && <p className="t-num text-[clamp(6rem,min(24vw,46vh),27rem)]">{p.next.year}</p>}<h2 className={H2 + " mt-[3vh]"} dir="auto">{p.next ? p.next.data.title : copy.commitmentsTitle}</h2></Up>{c.length ? <ul className={BODY + " mt-[4vh] space-y-[1.4vh]"}>{c.slice(0, 5).map((x, d) => <Point key={d} d={d}>{x}</Point>)}</ul> : p.next && <Up d={0.3}><p className={BODY + " mt-[2vh] text-white/80"} dir="auto">{p.next.data.subtitle}</p></Up>}</div>;
    }
    case "close":
      return <div className={pad + " relative justify-between overflow-hidden"}><span aria-hidden className="absolute top-1/2 right-0 size-[70vh] translate-x-1/3 -translate-y-1/2 rotate-45 border-[9vh] border-navy-2" /><Up>{p.logoWhite}</Up><Up d={0.2}><p className={H1 + " relative max-w-[15ch] !leading-[1.05]"} dir="auto">{copy.closing}</p></Up><Up d={0.5} className="relative"><p className={BODY} dir="auto">{copy.name}, {copy.department}</p></Up></div>;
  }
}

function Area({ a, p, byId }: { a: Rec; p: DeckProps; byId: Map<string, Rec> }) {
  const open = useViewer();
  const [pick, setPick] = useState(0);
  const kind = str(a.data, "kind"), projects = related(a, byId, "project"), platforms = projects.filter(isPlatform);
  const steps = rows(a.data, "steps").map((x) => ({ title: str(x, "title"), detail: str(x, "detail") }));
  const media = [a, ...projects.filter((x) => !isPlatform(x))].flatMap((r) => r.files).filter((f) => (f.kind === "image" || f.kind === "video") && !["before", "evidence", "certificate"].includes(f.slot));
  if (kind === "Finance process" && steps.length > 1) return <div className={pad + " justify-center gap-[6vh]"}><Up><h2 className={H2} dir="auto">{a.title}</h2></Up><Up d={0.2}><Process steps={steps} dark /></Up></div>;
  if (platforms.length) { const x = platforms[Math.min(pick, platforms.length - 1)]; return (
    <div className={pad + " justify-center"}><Up><h2 className={H2} dir="auto">{a.title}</h2></Up><div className="mt-[4vh] grid items-center gap-x-[5vw] gap-y-8 lg:grid-cols-[1fr_1.15fr]">
      <ul>{platforms.map((y, i) => <li key={y.id} className="border-t border-white/25"><button onClick={() => setPick(i)} aria-pressed={y === x} className={`${BODY} flex w-full cursor-pointer items-center gap-4 py-[1.9vh] text-left font-display ${y === x ? "font-extrabold" : "font-medium text-white/75 hover:text-white"}`} dir="auto"><Diamond size={13} filled={y === x} className={y === x ? "" : "opacity-40"} />{y.title}</button>{y === x && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} className="overflow-hidden"><div className="pb-[2.5vh] pl-7">{str(y.data, "objective") && <p className="mb-4 line-clamp-4" dir="auto">{str(y.data, "objective")}</p>}<PlatformButtons r={y} dark explore={false} /></div></motion.div>}</li>)}</ul>
      <motion.div key={x.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mx-auto w-full max-w-[min(50rem,92vh)]"><Devices r={x} dark /></motion.div></div></div>); }
  if (kind === "Recognition") {
    const wall = ofYear(p.records, p.year.year, "recognition");
    return <div className={pad + " justify-center"}><Up><h2 className={H2} dir="auto">{a.title}</h2></Up><ul className="mt-[5vh] grid gap-[3vw] md:grid-cols-3">{wall.slice(0, 6).map((r, i) => { const c = r.files.filter((f) => f.slot === "certificate"); return <li key={r.id}><Up d={i * 0.15}><button disabled={!c.length} onClick={() => open(c)} className="block w-full cursor-pointer border-[0.6rem] border-navy bg-white p-3 shadow-[0_24px_40px_-20px_rgba(11,26,74,0.45)] disabled:cursor-default" aria-label={`Certificate: ${r.title}`}><span className="grid aspect-[4/3] max-h-[34vh] w-full place-items-center bg-mist">{c[0]?.kind === "image" ? <img src={src(c[0])} alt="" className="size-full object-contain" /> : <span className="px-4 text-slate">{c[0] ? "Open certificate" : "Original certificate to be added"}</span>}</span></button><p className={BODY + " mt-[2.5vh] font-display font-bold"} dir="auto">{r.title}</p><p className="text-slate" dir="auto">{[str(r.data, "organisation"), fmtDate(str(r.data, "date"))].filter(Boolean).join(", ")}</p></Up></li>; })}</ul></div>;
  }
  const back = media.find((f) => f.kind === "image"), covers = list(a.data, "covers"), points = [...covers, ...projects.map((x) => x.title)].slice(0, 8);
  return (
    <div className="relative min-h-full">
      {back && <><motion.img src={src(back)} alt="" initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 8, ease: "linear" }} className="absolute inset-0 size-full object-cover" /><span className="absolute inset-0 bg-navy/70 lg:bg-transparent lg:bg-linear-to-r lg:from-navy/95 lg:via-navy/80 lg:via-55% lg:to-navy/10" /></>}
      <div className={pad + " relative min-h-[calc(100dvh-5rem)] justify-between gap-[4vh]"}><Up><h2 className={H1 + " max-w-[13ch]"} dir="auto">{a.title}</h2>{str(a.data, "summary") && <p className={BODY + " mt-[3vh] line-clamp-4 max-w-[52ch] text-white/90"} dir="auto">{str(a.data, "summary")}</p>}</Up>
        <div>{!!points.length && <ul className={`${BODY} grid gap-x-12 gap-y-[1.6vh] sm:grid-cols-2 ${back ? "lg:max-w-[58vw]" : ""}`}>{points.map((x, d) => <Point key={x + d} d={d}>{x}</Point>)}</ul>}{!!media.length && <div className="mt-[4vh]"><Photos files={media} /></div>}</div></div>
    </div>
  );
}

function Photos({ files }: { files: FileView[] }) {
  const open = useViewer();
  return <div className="flex gap-2">{files.slice(0, 6).map((f, i) => <motion.button key={f.id} onClick={() => open(files, i)} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.08 }} className="group relative h-[20vh] min-w-0 flex-1 cursor-pointer overflow-hidden bg-navy-2" aria-label={`Open ${f.caption || f.name}`}>{f.kind === "image" ? <img src={src(f)} alt="" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" /> : <VideoThumb f={f} />}{i === 5 && files.length > 6 && <span className="absolute inset-0 grid place-items-center bg-navy/70 text-2xl font-bold text-white">+{files.length - 6}</span>}</motion.button>)}</div>;
}
