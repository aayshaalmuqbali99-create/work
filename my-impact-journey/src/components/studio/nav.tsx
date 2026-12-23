"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Award, BookOpen, CalendarRange, Camera, ClipboardList, Database, FolderKanban, Gauge, GraduationCap, Image as ImageIcon, LayoutDashboard, Layers, ListChecks, Map as MapIcon, Menu, Sparkles, Target, Type, Users, X } from "lucide-react";

const GROUPS = [
  ["", [["", "Overview", LayoutDashboard]]],
  ["This year", [["kpi", "Official KPIs", Gauge], ["area", "Contributions", Layers], ["project", "Projects", FolderKanban], ["recognition", "Recognition", Award], ["pillar", "Beyond Expectations", Sparkles], ["criterion", "Assessment criteria", ListChecks]]],
  ["Looking ahead", [["objective", "Personal objectives", Target], ["initiative", "Innovation roadmap", MapIcon], ["development", "Development plan", GraduationCap], ["journal", "Monthly journal", BookOpen]]],
  ["Capabilities", [["equipment", "Equipment", Camera], ["skill", "Skills", ClipboardList]]],
  ["Platform", [["years", "Years and sections", CalendarRange], ["text", "Text and lists", Type], ["brand", "Logo, font, portrait", ImageIcon], ["people", "People", Users], ["data", "Backup and export", Database]]],
] as const;

export function StudioNav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const active = path.split("/")[2] ?? "";
  return (
    <>
      <button className="btn-line m-4 lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? <X size={18} /> : <Menu size={18} />}Workspace menu</button>
      <nav aria-label="Workspace" className={`${open ? "block" : "hidden"} px-4 pb-6 lg:block lg:py-6`}>
        {GROUPS.map(([title, items]) => <div key={title} className="mb-5">{title && <p className="mb-1 px-3 text-sm font-semibold text-slate">{title}</p>}<ul>{items.map(([k, label, Icon]) => <li key={k}><Link href={`/studio${k && `/${k}`}`} aria-current={active === k ? "page" : undefined} className="flex items-center gap-3 px-3 py-2 text-[0.95rem] font-medium hover:bg-mist aria-[current]:bg-navy aria-[current]:font-semibold aria-[current]:text-white"><Icon size={18} />{label}</Link></li>)}</ul></div>)}
      </nav>
    </>
  );
}
