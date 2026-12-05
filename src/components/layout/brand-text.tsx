/* eslint-disable @next/next/no-img-element */
import { Fragment } from "react";

const WORD = /(عُمانتل|عمانتل|Omantel)/g;

/**
 * Renders a text with the word "عُمانتل" / "Omantel" drawn as the official Omantel logotype
 * (brand guidelines 2024, pages 5–8) instead of a font. `inverted` uses the reverse logotype
 * (white with the orange spark) for dark backgrounds.
 */
export function BrandText({ text, inverted = false }: { text: string; inverted?: boolean }) {
  const parts = text.split(WORD);
  if (parts.length === 1) return <>{text}</>;
  return (
    <>
      {parts.map((p, i) => {
        if (i % 2 === 0) return <Fragment key={i}>{p}</Fragment>;
        const ar = p !== "Omantel";
        const src = `/brand/omantel-${ar ? "ar" : "en"}${inverted ? "-white" : ""}.png`;
        return (
          <img
            key={i}
            src={src}
            alt={p}
            width={ar ? 1719 : 1731}
            height={ar ? 395 : 346}
            className={ar ? "inline-block h-[1.05em] w-auto align-[-0.28em]" : "inline-block h-[0.82em] w-auto align-[-0.06em]"}
            draggable={false}
          />
        );
      })}
    </>
  );
}
