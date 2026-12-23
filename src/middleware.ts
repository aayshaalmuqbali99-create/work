import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { SESSION_COOKIE } from "./lib/auth/constants";
import { ACCESS_COOKIE, accessToken } from "./lib/site-access";

const intl = createMiddleware(routing);

/**
 * The site is closed to the public (owner's request). Every address — pages, photos, files,
 * the control panel — answers with this short notice. Set SITE_CLOSED to false to reopen.
 * SITE_OPEN=1 opens it on one machine only (local testing); it is not set on the hosting.
 */
const SITE_CLOSED = process.env.SITE_OPEN !== "1";
const CLOSED_PAGE = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>غير متاح</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,sans-serif;background:#F6F6F8;color:#1D1D1D;text-align:center}h1{color:#2D13EA;font-size:22px;margin:0 0 8px}p{margin:4px 0;color:#555}</style></head><body><main><h1>الموقع غير متاح حالياً</h1><p>This site is not available.</p></main></body></html>`;

/**
 * 1. Optional private preview: when SITE_PASSWORD is set, visitors must enter it once (cookie, 30 days).
 *    The control panel keeps its own login and is not behind this password.
 * 2. Optimistic admin guard: no session cookie → admin login page (real checks run on the server).
 * 3. Locale routing (/ar, /en).
 */
export default async function middleware(req: NextRequest) {
  if (SITE_CLOSED) {
    return new NextResponse(CLOSED_PAGE, {
      status: 503,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" },
    });
  }
  const { pathname, search } = req.nextUrl;
  // API routes, Next internals, uploaded media and files pass straight through (the matcher
  // covers every address only so that the closed notice above reaches them too).
  if (/^\/(api|_next|_vercel|media)(\/|$)/.test(pathname) || /\.[^/]+$/.test(pathname)) return NextResponse.next();
  const admin = pathname.match(/^\/(ar|en)\/admin(\/.*)?$/);

  const sitePassword = process.env.SITE_PASSWORD;
  if (sitePassword && !admin) {
    const loc = pathname.match(/^\/(ar|en)(\/|$)/)?.[1];
    const isAccessPage = /^\/(ar|en)\/access\/?$/.test(pathname);
    if (loc && !isAccessPage && req.cookies.get(ACCESS_COOKIE)?.value !== (await accessToken(sitePassword))) {
      const url = new URL(`/${loc}/access`, req.url);
      url.searchParams.set("next", pathname + search);
      return NextResponse.redirect(url);
    }
  }

  if (admin && !(admin[2] ?? "").startsWith("/login") && !req.cookies.has(SESSION_COOKIE)) {
    return NextResponse.redirect(new URL(`/${admin[1]}/admin/login`, req.url));
  }
  return intl(req);
}

export const config = {
  // While the site is closed: every address. When reopening, restore the line below.
  // matcher: "/((?!api|_next|_vercel|media|.*\\..*).*)",
  matcher: "/:path*",
};
