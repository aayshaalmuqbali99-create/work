import Link from "next/link";
import { logoutAction } from "@/app/actions";
import { BrandFont, Logo } from "@/components/site/shell";
import { StudioNav } from "@/components/studio/nav";
import { ViewerProvider } from "@/components/ui/viewer";
import { requireAdminPage } from "@/lib/auth";
import { adminView } from "@/lib/content";

export const metadata = { title: "My Workspace" };
export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  const { brand } = await adminView();
  return (
    <ViewerProvider>
      <BrandFont brand={brand} />
      <header className="sticky top-0 z-40 flex h-14 items-center gap-5 border-b border-line bg-white px-5"><Link href="/"><Logo brand={brand} className="h-5" /></Link><span className="hidden border-l border-line pl-5 font-display font-bold sm:block">My Workspace</span><Link href="/" className="link ml-auto text-[0.95rem]">View portfolio</Link><form action={logoutAction}><button className="link cursor-pointer text-[0.95rem]">Sign out</button></form></header>
      <div className="lg:grid lg:grid-cols-[16.5rem_1fr]"><aside className="border-b border-line lg:sticky lg:top-14 lg:h-[calc(100dvh-3.5rem)] lg:overflow-y-auto lg:border-r lg:border-b-0"><StudioNav /></aside><main className="min-w-0 px-5 py-8 sm:px-8 lg:px-12"><div className="mx-auto max-w-5xl">{children}</div></main></div>
    </ViewerProvider>
  );
}
