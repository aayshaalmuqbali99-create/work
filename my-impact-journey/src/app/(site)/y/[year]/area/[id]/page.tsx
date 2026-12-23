import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ExternalLink } from "lucide-react";
import { Block, DetailHead, FieldBlocks, FileBlocks, RelatedLinks } from "@/components/site/detail";
import { Devices, PlatformButtons } from "@/components/site/platform";
import { Process } from "@/components/site/process";
import { RecognitionWall } from "@/components/site/recognition";
import { Items, Missing, Status } from "@/components/site/shell";
import { Reveal } from "@/components/ui/motion";
import { BeforeAfter } from "@/components/ui/viewer";
import { view } from "@/lib/content";
import { cover, hrefOf, isPlatform, related, slot } from "@/lib/present";
import { ofYear } from "@/lib/stats";
import { fmtDate, list, rows, safeUrl, str, type Rec } from "@/lib/types";

export default async function AreaPage({ params }: { params: Promise<{ year: string; id: string }> }) {
  const { year, id } = await params;
  const { records, edit } = await view();
  const a = records.find((r) => r.id === id && r.type === "area" && r.year === Number(year));
  if (!a) notFound();
  const byId = new Map(records.map((r) => [r.id, r]));
  const kind = str(a.data, "kind"), projects = related(a, byId, "project");
  const platforms = projects.filter(isPlatform), others = projects.filter((p) => !isPlatform(p));
  const steps = rows(a.data, "steps").map((s) => ({ title: str(s, "title"), detail: str(s, "detail") }));
  const wall = kind === "Recognition" ? ofYear(records, a.year!, "recognition") : [];
  const before = slot(a, "before"), after = slot(a, "after"), pairs = before.slice(0, after.length);
  const published = rows(a.data, "published").filter((p) => safeUrl(str(p, "url")));
  const all = ofYear(records, a.year!, "area"), next = all[(all.indexOf(a) + 1) % all.length];
  const linked = (r: Rec) => r.links.map((l) => byId.get(l)).filter((x): x is Rec => !!x && (x.type === "project" || x.type === "area")).map((x) => ({ title: x.title, href: hrefOf(x) }));
  return (
    <article>
      <DetailHead back={`/y/${year}#areas`} backLabel={`${year} contributions`} title={a.title} r={a} edit={edit}>
        {str(a.data, "summary") && <p className="t-lead mt-8 max-w-[58ch] whitespace-pre-line" dir="auto">{str(a.data, "summary")}</p>}
      </DetailHead>
      {steps.length > 1 && <section className="bg-navy py-20 text-white"><div className="wrap"><h2 className="t-title mb-14">How the process works</h2><Process steps={steps} dark /></div></section>}
      {platforms.map((p, i) => (
        <section key={p.id} className={i % 2 ? "bg-navy py-20 text-white lg:py-28" : "bg-mist py-20 lg:py-28"}>
          <div className="wrap grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
            <Reveal className={i % 2 ? "lg:order-2" : ""}><Devices r={p} dark={i % 2 === 1} /></Reveal>
            <Reveal delay={0.12}><h2 className="t-title" dir="auto">{p.title}</h2>{str(p.data, "status") && <p className="mt-3"><Status>{str(p.data, "status")}</Status></p>}{(str(p.data, "objective") || str(p.data, "need")) && <p className="mt-5 line-clamp-6 max-w-[52ch] text-lg whitespace-pre-line" dir="auto">{str(p.data, "objective") || str(p.data, "need")}</p>}<div className="mt-8"><PlatformButtons r={p} dark={i % 2 === 1} /></div>
              {edit && (!str(p.data, "url") || !slot(p, "screenshot").length) && <Link href={`/studio/project/${p.id}`} className="no-print mt-5 inline-block text-sm font-semibold underline underline-offset-4">Add {[!str(p.data, "objective") && "description", !slot(p, "screenshot").length && "screenshots", !slot(p, "video").length && !str(p.data, "demoUrl") && "demo video", !str(p.data, "url") && "platform link"].filter(Boolean).join(", ")}</Link>}</Reveal>
          </div>
        </section>
      ))}
      <div className="wrap py-16">
        {!!wall.length && <div className="mb-16"><RecognitionWall items={wall} edit={edit} links={Object.fromEntries(wall.map((w) => [w.id, linked(w).filter((l) => !l.href.endsWith(a.id))]))} /></div>}
        {kind === "Recognition" && !wall.length && <Missing edit={edit} href={`/studio/recognition?year=${year}`} className="mb-10">Add a recognition or certificate</Missing>}
        {!!list(a.data, "covers").length && <Block title="What it covers"><Items items={list(a.data, "covers")} /></Block>}
        {!!others.length && <section className="border-t border-line py-12"><h2 className="t-title mb-8">Projects</h2><ProjectTiles items={others} byId={byId} /></section>}
        {["Media", "Events", "Training"].includes(kind) && <Missing edit={edit} href={`/studio/project?year=${year}`} className="mb-6">Add a project and link it to this area</Missing>}
        <FileBlocks r={a} slots={["gallery", "video"]} edit={edit} />
        {!!pairs.length && <section className="border-t border-line py-10"><h2 className="mb-6 text-xl font-bold">Before and after editing</h2><div className="grid gap-6 lg:grid-cols-2">{pairs.map((b, i) => <BeforeAfter key={b.id} before={b} after={after[i]} />)}</div></section>}
        <FileBlocks r={a} slots={["behind"]} edit={edit} />
        {!!published.length && <Block title="Published content"><ul className="space-y-2">{published.map((p, i) => <li key={i}><a className="link inline-flex items-center gap-2 text-lg" href={str(p, "url")} target="_blank" rel="noopener noreferrer">{str(p, "title") || str(p, "url")}<ExternalLink size={16} /></a></li>)}</ul></Block>}
        <FieldBlocks r={a} keys={["responsibilities", "accountability", "people", "feedback"]} edit={edit} />
        {kind !== "Recognition" && <RelatedLinks title="Recognition" items={related(a, byId, "recognition")} />}
        <FileBlocks r={a} slots={["evidence"]} edit={edit} />
        {next && next !== a && <div className="mt-10 border-t border-navy pt-8"><Link href={`/y/${year}/area/${next.id}`} className="group flex items-center justify-between gap-6"><span><span className="block text-slate">Next contribution</span><span className="t-title font-display font-bold group-hover:text-blue" dir="auto">{next.title}</span></span><ArrowRight size={32} className="shrink-0 transition-transform group-hover:translate-x-2" /></Link></div>}
      </div>
    </article>
  );
}

function ProjectTiles({ items, byId }: { items: Rec[]; byId: Map<string, Rec> }) {
  return (
    <ul className="grid gap-x-6 gap-y-12 md:grid-cols-2">
      {items.map((p) => { const c = cover(p, byId); return (
        <li key={p.id}><Link href={`/projects/${p.id}`} className="group block"><span className="block aspect-[16/10] overflow-hidden bg-mist">{c ? <img src={`/api/files/${c.id}`} alt="" loading="lazy" className="size-full object-cover transition-transform duration-700 ease-glide group-hover:scale-[1.04]" /> : <span className="grid size-full place-items-center text-slate">Photographs to be added</span>}</span><span className="mt-4 block font-display text-2xl font-bold group-hover:text-blue" dir="auto">{p.title}</span><span className="text-slate">{[fmtDate(str(p.data, "end") || str(p.data, "start")), str(p.data, "status")].filter(Boolean).join(" · ")}</span></Link></li>
      ); })}
    </ul>
  );
}
