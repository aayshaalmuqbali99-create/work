import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Editor } from "@/components/studio/editor";
import { requireAdminPage } from "@/lib/auth";
import { adminView } from "@/lib/content";
import { LOCAL } from "@/lib/db";
import { hrefOf } from "@/lib/present";
import { TYPES } from "@/lib/types";

export default async function EditPage({ params }: { params: Promise<{ type: string; id: string }> }) {
  await requireAdminPage();
  const { type, id } = await params;
  const { records, years, lists } = await adminView();
  const r = records.find((x) => x.id === id && x.type === type);
  if (!r) notFound();
  const def = TYPES[r.type];
  const options = Object.fromEntries(def.linkTo.map((l) => [l.type, records.filter((x) => x.type === l.type && x.id !== r.id).map((x) => ({ id: x.id, title: x.title, year: x.year }))]));
  return (
    <>
      <Link href={`/studio/${type}${r.year ? `?year=${r.year}` : ""}`} className="mb-6 inline-flex items-center gap-2 font-semibold hover:text-blue"><ArrowLeft size={18} />{def.many}</Link>
      <Editor key={r.id} rec={r} years={years.map((y) => y.year)} lists={lists} options={options} local={LOCAL} viewHref={hrefOf(r)} />
    </>
  );
}
