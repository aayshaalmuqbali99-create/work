import Image from "next/image";
import { getTranslations } from "next-intl/server";

type Scene = { src: string; width: number; height: number; caption: string };

/**
 * An AI-generated usage illustration, played like an old film: a slow camera move with grain and flicker.
 * Pure CSS (works in the offline HTML copy), pausable with a native checkbox, and still for reduced-motion users.
 * Always carries the "illustration, not archival" badge and note.
 */
export async function OldFilmScene({ scene }: { scene: Scene }) {
  const t = await getTranslations("Museum");
  return (
    <figure className="ls-film">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-[#111]">
        <Image src={scene.src} alt={scene.caption} fill quality={90} sizes="(min-width: 1024px) 560px, 95vw" className="ls-film-img object-cover" />
        <span className="ls-film-grain" aria-hidden="true" />
        <span className="ls-film-flicker" aria-hidden="true" />
        <span className="ls-film-scratch" aria-hidden="true" />
        <span className="ls-film-vignette" aria-hidden="true" />
        <span className="absolute start-3 top-3 rounded-full bg-black/80 px-3 py-1 text-xs font-semibold text-white">{t("sceneBadge")}</span>
        <label className="ls-film-pause-label absolute bottom-3 end-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-black/70 px-3 py-1 text-xs font-semibold text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-white">
          <input type="checkbox" className="ls-film-pause size-3.5 accent-white" />
          {t("pauseMotion")}
        </label>
      </div>
      <figcaption className="mt-2 text-center text-sm leading-relaxed text-muted">
        {scene.caption && <span className="block text-ink">{scene.caption}</span>}
        <span className="block">{t("sceneNote")}</span>
      </figcaption>
    </figure>
  );
}
