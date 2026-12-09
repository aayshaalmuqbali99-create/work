import Image from "next/image";
import { useTranslations } from "next-intl";
import { Film } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { MuseumPiece } from "@/features/museum/data";

export function MuseumCard({ p }: { p: MuseumPiece }) {
  const t = useTranslations("Museum");
  const img = p.photos[0];
  return (
    <Link href={`/museum/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface transition hover:-translate-y-0.5 hover:shadow-xl">
      <div className="relative grid h-56 place-items-center overflow-hidden bg-[#ECECF1]">
        {img && <Image src={img.src} alt={p.title} width={img.width} height={img.height} sizes="(min-width: 1024px) 400px, 95vw" className="size-full object-cover transition duration-500 group-hover:scale-[1.04]" />}
        {p.video && <span className="absolute start-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white"><Film className="size-3.5" />{t("hasVideo")}</span>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold text-[#B85600]">{[p.hall, t(`kind_${p.kind}`)].filter(Boolean).join(" · ")}</p>
        <h3 className="mt-1.5 text-lg font-bold text-navy">{p.title}</h3>
        {p.summary && <p className="mt-2 line-clamp-3 text-sm text-muted">{p.summary}</p>}
        {p.number && <p className="mt-auto pt-4 font-mono text-xs text-muted" dir="ltr">{p.number}</p>}
      </div>
    </Link>
  );
}
