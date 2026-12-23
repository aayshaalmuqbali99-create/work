import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Reveal } from "@/components/ui/motion";
import { Gallery } from "@/components/ui/viewer";
import { hrefOf } from "@/lib/present";
import { TYPES, applies, fmtDate, isEmpty, list, num, str, type Rec } from "@/lib/types";
import { EditLink, Hidden, Items, Missing, Prose } from "./shell";

export function DetailHead({ back, backLabel, title, meta, r, edit, children }: { back: string; backLabel: string; title: string; meta?: string; r: Rec; edit: boolean; children?: React.ReactNode }) {
  return (
    <header className="wrap pt-10 pb-16 lg:pt-14 lg:pb-24">
      <div className="mb-12 flex flex-wrap items-center gap-x-6 gap-y-3"><Link href={back} className="inline-flex items-center gap-2 font-semibold hover:text-blue"><ArrowLeft size={18} />{backLabel}</Link><EditLink edit={edit} href={`/studio/${r.type}/${r.id}`} label="Edit this page" /><Hidden edit={edit} visible={r.visible} /></div>
      {meta && <p className="mb-4 text-lg font-semibold text-slate" dir="auto">{meta}</p>}
      <h1 className="t-chapter max-w-[18ch]" dir="auto">{title}</h1>
      {children}
    </header>
  );
}

/** Title at the side, content in a readable column. Sections without content appear only to the administrator. */
export function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return <Reveal><section className="grid gap-4 border-t border-line py-9 lg:grid-cols-[17rem_1fr] lg:gap-10"><h2 className="text-xl font-bold tracking-normal">{title}</h2><div>{children}</div></section></Reveal>;
}

/** Renders text, list, number and date fields from the content model in order. */
export function FieldBlocks({ r, keys, edit }: { r: Rec; keys: string[]; edit: boolean }) {
  const defs = TYPES[r.type].fields.filter((f) => keys.includes(f.key) && applies(f.when, r.data));
  const missing = defs.filter((f) => isEmpty(r.data[f.key]));
  return (
    <>
      {defs.filter((f) => !isEmpty(r.data[f.key])).map((f) => (
        <Block key={f.key} title={f.label}>
          {f.kind === "list" ? <Items items={list(r.data, f.key)} /> : f.kind === "number" ? <p className="t-num text-6xl">{num(r.data, f.key)}</p> : f.kind === "date" ? <p>{fmtDate(str(r.data, f.key))}</p> : <Prose>{str(r.data, f.key)}</Prose>}
        </Block>
      ))}
      {!!missing.length && <Missing edit={edit} href={`/studio/${r.type}/${r.id}`} className="my-6">Still to add: {missing.map((m) => m.label.toLowerCase()).join(", ")}</Missing>}
    </>
  );
}

export function FileBlocks({ r, slots, edit }: { r: Rec; slots: string[]; edit: boolean }) {
  const defs = TYPES[r.type].slots.filter((s) => slots.includes(s.key) && applies(s.when, r.data));
  const empty = defs.filter((s) => !r.files.some((f) => f.slot === s.key));
  return (
    <>
      {defs.filter((s) => !empty.includes(s)).map((s) => <section key={s.key} className="border-t border-line py-10"><h2 className="mb-6 text-xl font-bold tracking-normal">{s.label.replace(/ \(.*/, "")}</h2><Gallery files={r.files.filter((f) => f.slot === s.key)} /></section>)}
      {!!empty.length && <Missing edit={edit} href={`/studio/${r.type}/${r.id}#files`} className="my-6">Files to upload: {empty.map((s) => s.label.replace(/ \(.*/, "").toLowerCase()).join(", ")}</Missing>}
    </>
  );
}
export function RelatedLinks({ title, items }: { title: string; items: Rec[] }) {
  if (!items.length) return null;
  return <Block title={title}><ul className="space-y-2">{items.map((x) => <li key={x.id}><Link href={hrefOf(x)} className="link text-lg" dir="auto">{x.title}</Link></li>)}</ul></Block>;
}
