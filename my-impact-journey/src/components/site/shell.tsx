import Link from "next/link";
import type { Brand } from "@/lib/content";

export function Logo({ brand, white = false, className = "h-6" }: { brand: Brand; white?: boolean; className?: string }) {
  const custom = white ? brand.logoWhite : brand.logo;
  return <img src={custom ? `/api/brand/${white ? "logoWhite" : "logo"}?v=${custom.slice(0, 8)}` : `/brand/omantel-en${white ? "-white" : ""}.png`} alt="Omantel" className={`w-auto ${className}`} />;
}
export function BrandFont({ brand }: { brand: Brand }) {
  return brand.font ? <style>{`@font-face{font-family:"Brand";src:url("/api/brand/font?v=${brand.font.slice(0, 8)}");font-display:swap}:root{--font-brand:"Brand"}`}</style> : null;
}

/** Visible to the administrator only: names what is missing and leads straight to where it is added. */
export function Missing({ edit, href, children, className = "" }: { edit: boolean; href: string; children: React.ReactNode; className?: string }) {
  if (!edit) return null;
  return <Link href={href} className={`no-print flex items-center gap-3 border border-dashed border-slate/60 px-4 py-3 text-[0.95rem] text-slate hover:border-navy hover:text-navy ${className}`}><span className="size-2.5 shrink-0 rotate-45 border border-orange" />{children}</Link>;
}
export function EditLink({ edit, href, label = "Edit", dark }: { edit: boolean; href: string; label?: string; dark?: boolean }) {
  return edit ? <Link href={href} className={`no-print text-sm font-semibold underline underline-offset-4 ${dark ? "text-white" : "text-blue"}`}>{label}</Link> : null;
}
export const Hidden = ({ edit, visible }: { edit: boolean; visible: boolean }) => (edit && !visible ? <span className="no-print inline-block bg-mist px-2 py-0.5 text-xs font-semibold text-slate">Hidden from managers</span> : null);
export const Status = ({ children }: { children: string }) => {
  const done = children === "Completed" || children === "Live" || children === "Achieved";
  return <span className="inline-flex items-center gap-2 text-sm font-semibold whitespace-nowrap"><span className={`size-2.5 rotate-45 border border-orange ${done ? "bg-orange" : "bg-white"}`} />{children}</span>;
};

export function Prose({ children, className = "" }: { children: string; className?: string }) {
  return <p dir="auto" className={`max-w-[68ch] whitespace-pre-line ${className}`}>{children}</p>;
}
export function Items({ items }: { items: string[] }) {
  return <ul className="max-w-[68ch] space-y-2.5">{items.map((x, i) => <li key={i} dir="auto" className="flex gap-3"><span className="mt-[0.6em] size-2 shrink-0 rotate-45 bg-orange" />{x}</li>)}</ul>;
}
export function Chapter({ id, chapter, title, sub, children, aside }: { id: string; chapter?: string; title: string; sub: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section id={id} className="border-t border-line py-20 sm:py-28 lg:py-32">
      <div className="wrap">
        <header className="mb-12 grid items-end gap-6 lg:mb-16 lg:grid-cols-[1fr_auto]">
          <div>{chapter && <p className="mb-4 font-display text-lg font-bold text-orange-deep">{chapter}</p>}<h2 className="t-chapter max-w-[16ch]" dir="auto">{title}</h2><p className="t-lead mt-5 max-w-[46ch]" dir="auto">{sub}</p></div>
          {aside}
        </header>
        {children}
      </div>
    </section>
  );
}
