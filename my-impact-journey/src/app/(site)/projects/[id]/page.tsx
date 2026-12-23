import { notFound } from "next/navigation";
import { ExternalLink, Play } from "lucide-react";
import { Block, DetailHead, FieldBlocks, FileBlocks, RelatedLinks } from "@/components/site/detail";
import { Devices, PlatformButtons } from "@/components/site/platform";
import { Status } from "@/components/site/shell";
import { BeforeAfter } from "@/components/ui/viewer";
import { view } from "@/lib/content";
import { isPlatform, related, slot } from "@/lib/present";
import { fmtDate, str } from "@/lib/types";

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { records, edit } = await view();
  const p = records.find((r) => r.id === id && r.type === "project");
  if (!p) notFound();
  const byId = new Map(records.map((r) => [r.id, r]));
  const platform = isPlatform(p), url = str(p.data, "url"), demo = str(p.data, "demoUrl");
  const hero = slot(p, "gallery", "after").find((f) => f.kind === "image");
  const before = slot(p, "before"), after = slot(p, "after"), pairs = before.slice(0, after.length);
  const facts = [["Category", str(p.data, "category")], ["Department", str(p.data, "department")], ["Started", fmtDate(str(p.data, "start"))], ["Completed", fmtDate(str(p.data, "end"))]].filter(([, v]) => v);
  return (
    <article>
      <DetailHead back="/projects" backLabel="Projects" title={p.title} meta={[p.year, str(p.data, "format")].filter(Boolean).join(", ")} r={p} edit={edit}>
        <div className="mt-6 flex flex-wrap items-center gap-6">{str(p.data, "status") && <Status>{str(p.data, "status")}</Status>}</div>
        {!!facts.length && <dl className="mt-10 flex flex-wrap gap-x-14 gap-y-5">{facts.map(([a, b]) => <div key={a}><dt className="text-sm font-semibold text-slate">{a}</dt><dd className="mt-0.5 font-semibold" dir="auto">{b}</dd></div>)}</dl>}
        {!platform && (url || demo) && <div className="mt-10 flex flex-wrap gap-3">{url && <a className="btn-main" href={url} target="_blank" rel="noopener noreferrer">Open published link<ExternalLink size={17} /></a>}{demo && <a className="btn-line" href={demo} target="_blank" rel="noopener noreferrer"><Play size={16} />Watch video</a>}</div>}
      </DetailHead>
      {platform && <section className="bg-mist py-16 lg:py-24"><div className="wrap"><div className="mx-auto max-w-4xl"><Devices r={p} /><div className="mt-12 flex justify-center"><PlatformButtons r={p} explore={false} /></div></div></div></section>}
      {!platform && hero && <img src={`/api/files/${hero.id}`} alt={hero.caption} className="max-h-[80vh] w-full object-cover" />}
      <div className="wrap py-16">
        <FieldBlocks r={p} keys={["need", "objective", "contribution", "responsibilities", "planning", "coordination", "concept", "execution", "features", "output", "relatedTo", "people", "challenges", "actions", "deliverables", "impact", "future", "feedback", "recognition"]} edit={edit} />
        <FileBlocks r={p} slots={["screenshot", "mobile", "gallery", "video"]} edit={edit} />
        {!!pairs.length && <section className="border-t border-line py-10"><h2 className="mb-6 text-xl font-bold">Before and after editing</h2><div className="grid gap-6 lg:grid-cols-2">{pairs.map((b, i) => <BeforeAfter key={b.id} before={b} after={after[i]} />)}</div></section>}
        <FileBlocks r={p} slots={["behind", "evidence"]} edit={edit} />
        <RelatedLinks title="Part of" items={[...related(p, byId, "area"), ...related(p, byId, "kpi")]} />
        {!!related(p, byId, "skill").length && <Block title="Skills applied"><p className="text-lg">{related(p, byId, "skill").map((s) => s.title).join(", ")}</p></Block>}
      </div>
    </article>
  );
}
