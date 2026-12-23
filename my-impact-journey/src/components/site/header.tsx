"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { logoutAction, previewAction } from "@/app/actions";

export function Header({ logo, platform, years, admin, preview, userName }: { logo: React.ReactNode; platform: string; years: number[]; admin: boolean; preview: boolean; userName: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const links = [...years.map((y) => ({ href: `/y/${y}`, label: String(y) })), { href: "/projects", label: "Projects" }];
  const now = Number(/^\/y\/(\d+)/.exec(path)?.[1]) || years[0];
  const modes = (
    <>
      {admin && !preview && <Link href="/studio" className="btn-line btn-sm">My Workspace</Link>}
      {admin && <form action={previewAction.bind(null, !preview)}><button className={`${preview ? "btn-hot" : "btn-line"} btn-sm`}>{preview ? "Leave Management View" : "Management View"}</button></form>}
      {now && <Link href={`/y/${now}/present`} className="btn-main btn-sm">Present</Link>}
    </>
  );
  return (
    <header className="no-print sticky top-0 z-40 border-b border-line bg-white">
      <div className="wrap flex h-16 items-center gap-6">
        <Link href="/" className="flex items-center gap-4">{logo}<span className="hidden border-l border-line pl-4 font-display font-bold sm:block">{platform}</span></Link>
        <nav className="ml-auto hidden items-center gap-6 lg:flex" aria-label="Main">
          {links.map((l) => <Link key={l.href} href={l.href} aria-current={path.startsWith(l.href) ? "page" : undefined} className="border-b-2 border-transparent py-1 font-semibold hover:border-line aria-[current]:border-orange">{l.label}</Link>)}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">{modes}</div>
        <button className="icon-btn ml-auto lg:ml-0" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <div className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line bg-white shadow-xl">
          <div className="wrap grid gap-1 py-6">
            {links.map((l) => <Link key={l.href} href={l.href} className="py-2 font-display text-2xl font-bold hover:text-blue lg:hidden">{l.label}</Link>)}
            <div className="mt-3 flex flex-wrap gap-2 lg:hidden">{modes}</div>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-4 text-[0.95rem] lg:mt-0 lg:border-0 lg:pt-0"><span className="text-slate">Signed in as {userName}</span><Link href="/account" className="link">Change password</Link><form action={logoutAction}><button className="link cursor-pointer">Sign out</button></form></div>
          </div>
        </div>
      )}
    </header>
  );
}
