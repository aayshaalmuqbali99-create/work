import { Library } from "@/components/site/library";
import { EditLink, Missing } from "@/components/site/shell";
import { view } from "@/lib/content";
import { cover } from "@/lib/present";
import { DONE_STATUS, str } from "@/lib/types";

export const metadata = { title: "Projects" };
export default async function Projects() {
  const { records, copy, edit } = await view();
  const byId = new Map(records.map((r) => [r.id, r]));
  const items = records.filter((r) => r.type === "project").sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || a.position - b.position);
  return (
    <div className="wrap py-16 lg:py-24">
      <div className="mb-14 flex flex-wrap items-end justify-between gap-6"><div><h1 className="t-chapter" dir="auto">{copy.libraryTitle}</h1><p className="t-lead mt-5" dir="auto">{copy.librarySub}</p></div><EditLink edit={edit} href="/studio/project" label="Manage projects" /></div>
      <Library items={items.map((p) => { const c = cover(p, byId); return { id: p.id, title: p.title, year: p.year, category: str(p.data, "category"), department: str(p.data, "department"), status: str(p.data, "status"), format: str(p.data, "format"), cover: c && `/api/files/${c.id}`, done: DONE_STATUS.includes(str(p.data, "status")), hidden: !p.visible }; })} />
      {!items.length && <Missing edit={edit} href="/studio/project">Add your first project</Missing>}
    </div>
  );
}
