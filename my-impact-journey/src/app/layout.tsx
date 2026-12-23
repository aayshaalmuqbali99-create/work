import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Motion } from "@/components/ui/motion";
import "./globals.css";

const display = localFont({ src: "../fonts/red-hat-display-latin-wght-normal.woff2", weight: "300 900", variable: "--font-red-display" });
const text = localFont({ src: "../fonts/red-hat-text-latin-wght-normal.woff2", weight: "300 700", variable: "--font-red-text" });
const kufi = localFont({ src: "../fonts/noto-kufi-arabic-arabic-wght-normal.woff2", weight: "100 900", variable: "--font-kufi", preload: false, adjustFontFallback: false });

export const metadata: Metadata = { title: { default: "My Impact Journey", template: "%s · My Impact Journey" }, robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#0B1A4A" };
export const dynamic = "force-dynamic";

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} ${kufi.variable}`}>
      <body><Motion>{children}</Motion></body>
    </html>
  );
}
