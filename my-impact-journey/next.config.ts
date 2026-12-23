import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  output: process.env.STANDALONE === "1" ? "standalone" : undefined,
  outputFileTracingRoot: path.resolve("."),
  serverExternalPackages: ["@electric-sql/pglite", "pg", "sharp", "@node-rs/argon2", "@react-pdf/renderer", "yazl", "yauzl"],
  // The PDF report reads these at run time, so packaged servers (Docker, Vercel) must carry them.
  outputFileTracingIncludes: { "/api/summary/*": ["./public/brand/*", "./node_modules/pdfkit/js/standard-fonts/**/*"] },
  experimental: { serverActions: { bodySizeLimit: "2mb" } },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'; object-src 'self'; base-uri 'self'; form-action 'self'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
    ];
  },
};
export default nextConfig;
