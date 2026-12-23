import Link from "next/link";
import { addYear } from "@/app/actions";
import { YearForm } from "@/components/studio/settings";
import { ActionForm, Input } from "@/components/ui/form";
import { requireAdminPage } from "@/lib/auth";
import { adminView } from "@/lib/content";

export default async function Years({ searchParams }: { searchParams: Promise<{ year?: string }> }) {
  const wanted = Number((await searchParams).year);
  await requireAdminPage();
  const { years } = await adminView();
  const y = years.find((x) => x.year === wanted) ?? years[0];
  return (
    <>
      <h1 className="t-title">Years and sections</h1>
      <div className="mt-8 flex flex-wrap items-end justify-between gap-8 border-b-2 border-navy pb-6"><nav className="flex flex-wrap gap-2" aria-label="Year">{years.map((x) => <Link key={x.year} href={`/studio/years?year=${x.year}`} aria-current={x === y ? "page" : undefined} className={x === y ? "btn-main" : "btn-line"}>{x.year}</Link>)}</nav><ActionForm action={addYear} submit="Add year" className="flex flex-wrap items-end gap-3"><Input label="New year" name="year" type="number" min={2000} max={2100} defaultValue={(years.at(-1)?.year ?? new Date().getFullYear() - 1) + 1} required /></ActionForm></div>
      {y && <div className="mt-8"><h2 className="mb-6 text-4xl">{y.year}</h2><YearForm key={y.year} y={y} /></div>}
    </>
  );
}
