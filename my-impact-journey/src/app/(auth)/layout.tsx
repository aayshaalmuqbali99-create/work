import { signedOutCopy } from "@/lib/content";
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const c = await signedOutCopy();
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <div className="relative flex min-h-56 flex-col justify-between overflow-hidden bg-navy p-8 text-white lg:p-14">
        <span aria-hidden className="absolute top-1/2 left-3/4 size-[34rem] -translate-1/2 rotate-45 border-[5rem] border-navy-2" /><span aria-hidden className="absolute top-[14%] left-3/4 size-20 -translate-1/2 rotate-45 bg-orange" />
        <img src="/brand/omantel-en-white.png" alt="Omantel" className="relative h-7 w-auto self-start" />
        <div className="relative"><p className="t-chapter max-w-[8ch] font-display font-extrabold tracking-tight" style={{ lineHeight: 1 }}>{c.platform}</p><p className="mt-5 text-lg text-white/85">{c.tagline}</p></div>
      </div>
      <div className="grid content-center px-6 py-14 sm:px-14"><div className="w-full max-w-md">{children}</div></div>
    </main>
  );
}
