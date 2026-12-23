import { Header } from "@/components/site/header";
import { BrandFont, Logo } from "@/components/site/shell";
import { ViewerProvider } from "@/components/ui/viewer";
import { view } from "@/lib/content";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const v = await view();
  return (
    <ViewerProvider>
      <BrandFont brand={v.brand} />
      <a href="#main" className="btn-main sr-only z-50 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
      <Header logo={<Logo brand={v.brand} />} platform={v.copy.platform} years={v.years.map((y) => y.year)} admin={v.user.role === "admin"} preview={v.preview} userName={v.user.name} />
      <main id="main">{children}</main>
      <footer className="no-print bg-navy text-white">
        <div className="wrap flex flex-wrap items-end justify-between gap-8 py-14">
          <div><Logo brand={v.brand} white className="h-7" /><p className="mt-5 text-white/80">{v.copy.name}, {v.copy.department}</p></div>
          <p className="font-display text-lg font-bold">{v.copy.tagline}</p>
        </div>
      </footer>
    </ViewerProvider>
  );
}
