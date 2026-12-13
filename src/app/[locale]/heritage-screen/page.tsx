import type { Metadata } from "next";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { setRequestLocale } from "next-intl/server";
import { getMuseumPieces, type MuseumPiece } from "@/features/museum/data";
import { HeritageScreen, type Slide } from "@/components/heritage/heritage-screen";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "إرث وطن · Omantel Heritage", robots: { index: false, follow: false } };

const short = (p: MuseumPiece) => {
  const s = p.summary || p.body[0] || "";
  return s.length > 280 ? s.slice(0, 277).replace(/\s+\S*$/, "") + "…" : s;
};

/**
 * "إرث وطن" display for screens in Omantel retail outlets: a full-screen, self-running show of the
 * published museum pieces in Arabic and English, each with a QR code to the piece's page.
 */
export default async function HeritageScreenPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const origin = `${h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https")}://${host}`;
  const [ar, en] = await Promise.all([getMuseumPieces("ar"), getMuseumPieces("en")]);
  const qr = (url: string) => QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#121018", light: "#ffffff" } });

  const slides: Slide[] = await Promise.all(
    ar
      .filter((p) => p.photos.length > 0)
      .map(async (a) => {
        const e = en.find((x) => x.slug === a.slug) ?? a;
        return {
          slug: a.slug,
          number: a.number,
          hallAr: a.hall,
          hallEn: e.hall,
          titleAr: a.title,
          titleEn: e.title,
          textAr: short(a),
          textEn: short(e),
          photos: a.photos.slice(0, 3).map((p) => ({ src: p.src, width: p.width, height: p.height })),
          qr: await qr(`${origin}/${locale}/museum/${a.slug}`),
        };
      }),
  );
  return <HeritageScreen slides={slides} museumQr={await qr(`${origin}/${locale}/museum`)} />;
}
