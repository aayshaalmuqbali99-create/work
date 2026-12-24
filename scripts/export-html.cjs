#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Export the public pages of the platform as a static HTML folder.
 *
 * Usage (with the site running, e.g. `npm run build && npm start`):
 *   node scripts/export-html.cjs --base http://localhost:3000 --out export/omantel-html --public-url https://example.com
 *
 * --only /ar/heritage-screen,/en/heritage-screen re-exports just those pages into an existing copy.
 *
 * --public-url is the address where the copy will be published; the QR codes on the «إرث وطن»
 * screen point to museum pages under it.
 *
 * The result opens straight from the disk (double-click index.html) or can be uploaded to
 * any static host. Every page is a plain index.html inside its own folder, with relative links,
 * and the photos, videos, fonts and styles copied next to it, so the files can be edited by hand.
 * A small script (assets/static.js) replaces the parts that used to need the server:
 * the phone menu, the language switch, the Omantel Lab filter and search, photo galleries,
 * the home slideshow, and the «إرث وطن» screen. Forms (purchase request, employee contribution)
 * and the control panel need the server, so they are marked as unavailable in this copy.
 */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith("--") ? [...acc, [a.slice(2), all[i + 1]]] : acc), []),
);
const BASE = (args.base || "http://localhost:3000").replace(/\/$/, "");
const OUT = path.resolve(args.out || "export/omantel-html");
const CONCURRENCY = Number(args.concurrency || 4);
const ONLY = args.only ? args.only.split(",").map((r) => r.trim()).filter(Boolean) : null;
const ORIGIN = new URL(BASE).origin;
const PUBLIC = args["public-url"] ? new URL(args["public-url"]) : null;

// The control panel needs the server; /ar/admin and /en/admin become a short page that says so.
const ADMIN_STUB = /^\/(ar|en)\/admin$/;
const SKIP = [/^\/(ar|en)\/admin\//, /^\/(ar|en)\/login/, /^\/api\//];
const isPage = (p) => /^\/(ar|en)(\/|$)/.test(p) && !SKIP.some((r) => r.test(p)) && !/\.[a-z0-9]{2,5}$/i.test(p);

const pages = new Map(); // route -> html (before URL rewriting)
const assets = new Map(); // site path -> local relative file
const log = (...m) => console.log(new Date().toISOString().slice(11, 19), ...m);

// The implementation roadmap (a control-panel tab on the site) is shown on the copy's control panel page.
const ROADMAP = {};
for (const loc of ["ar", "en"]) {
  const tmp = path.join(require("os").tmpdir(), `export-roadmap-${loc}.html`);
  require("child_process").execFileSync("npx", ["tsx", path.join(__dirname, "roadmap-html.ts"), tmp, loc], { stdio: "ignore" });
  ROADMAP[loc] = fs.readFileSync(tmp, "utf8");
}

const fileForRoute = (route) => path.join(route.replace(/^\/+/, "").replace(/\/+$/, ""), "index.html");

function rel(fromFile, toFile) {
  const r = path.relative(path.dirname(fromFile), toFile).split(path.sep).join("/");
  return r || path.basename(toFile);
}

/* ------------------------------------------------------------------ crawl */

async function scrollThrough(page) {
  await page.evaluate(async () => {
    const step = Math.max(300, Math.floor(window.innerHeight * 0.6));
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, document.body.scrollHeight);
    await new Promise((r) => setTimeout(r, 400));
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1600);
}

/** The «إرث وطن» screen: capture every slide so a small script can play them without the server. */
async function captureHeritage(page) {
  const count = await page.evaluate(() => document.querySelectorAll("[dir=rtl] .bottom-\\[4vh\\] > span").length);
  const slides = [];
  for (let k = 0; k < count; k++) {
    await page.waitForTimeout(2600);
    slides.push(await page.evaluate(() => document.querySelector("body > div [dir=rtl].fixed, [dir=rtl].fixed")?.innerHTML ?? ""));
    await page.keyboard.press("ArrowLeft");
  }
  await page.evaluate((all) => {
    const root = document.querySelector("[dir=rtl].fixed");
    root.setAttribute("data-static-heritage", "");
    root.innerHTML = all[0];
    all.forEach((html, k) => {
      const tpl = document.createElement("template");
      tpl.setAttribute("data-static-slide", String(k));
      tpl.innerHTML = html;
      document.body.appendChild(tpl);
    });
  }, slides);
}

/** Replace the live 3D canvas with a picture of it. */
async function capture3d(page, route) {
  const canvases = await page.$$("canvas");
  let n = 0;
  for (const c of canvases) {
    const box = await c.boundingBox();
    if (!box || box.width < 120 || box.height < 120) continue;
    await c.scrollIntoViewIfNeeded();
    await page.waitForTimeout(2500);
    const file = path.join("assets", "3d", `${route.replace(/^\/+/, "").replace(/\//g, "_")}-${n++}.png`);
    fs.mkdirSync(path.join(OUT, path.dirname(file)), { recursive: true });
    await c.screenshot({ path: path.join(OUT, file) });
    await c.evaluate((el, src) => {
      const img = document.createElement("img");
      img.src = src;
      img.alt = "";
      img.setAttribute("style", "width:100%;height:100%;object-fit:contain;display:block");
      el.replaceWith(img);
    }, "/__static__/" + file.split(path.sep).join("/"));
  }
  // The copy runs the real 3D viewer (scripts/viewer3d-static): keep the photos it uses as textures
  // inside the viewer box, so they are copied and three.js can load them offline.
  await page.evaluate(() => {
    const box = document.querySelector("[data-viewer3d]");
    if (!box) return;
    const used = performance.getEntriesByType("resource").map((e) => new URL(e.name).pathname).filter((u) => /^\/(devices|equipment|demo-models|media)\/.+\.(jpe?g|png|webp|glb)$/i.test(u));
    try {
      const fb = JSON.parse(box.dataset.viewer3d || "{}").fallbackImage;
      if (fb && fb.src) used.push(fb.src);
    } catch {}
    for (const u of new Set(used)) {
      const img = document.createElement("img");
      img.src = u;
      img.alt = "";
      img.hidden = true;
      img.setAttribute("data-v3d-src", u);
      box.appendChild(img);
    }
  });
}

async function cleanDom(page, route) {
  const roadmap = ROADMAP[route.split("/")[1]] || "";
  return page.evaluate(({ route, roadmap }) => {
    const locale = route.split("/")[1];
    const other = locale === "ar" ? "en" : "ar";

    // Scripts and Next.js runtime bits are not needed in a static copy.
    document.querySelectorAll("script, link[rel=preload][as=script], link[rel=modulepreload], next-route-announcer, nextjs-portal").forEach((e) => e.remove());
    document.querySelectorAll("link[rel=preload][as=image], link[rel=preload][as=font]").forEach((e) => e.remove());

    // The control panel needs the server: its links go to a page that explains this.
    document.querySelectorAll("a[href]").forEach((a) => {
      if (/^\/(ar|en)\/admin(\/|$)/.test(a.getAttribute("href"))) a.setAttribute("href", `/${locale}/admin`);
    });
    if (/^\/(ar|en)\/admin$/.test(route)) {
      const ar = locale === "ar";
      const main = document.querySelector("main");
      // The page is built from the about page, so move the active state to the control panel link.
      document.querySelectorAll('header a[aria-current="page"]').forEach((cur) => {
        const admin = cur.closest("ul")?.querySelector(`a[href="/${locale}/admin"]`);
        if (!admin) return;
        const c = cur.className;
        cur.className = admin.className;
        admin.className = c;
        cur.removeAttribute("aria-current");
        admin.setAttribute("aria-current", "page");
      });
      document.title = (ar ? "لوحة التحكم" : "Control panel") + " · " + document.title.split(" · ").pop();
      main.innerHTML = `<section style="max-width:720px;margin:0 auto;padding:96px 24px;text-align:center">
        <div style="width:72px;height:72px;margin:0 auto 24px;border-radius:20px;background:#EEEBFF;color:#2D13EA;display:grid;place-items:center">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
        </div>
        <h1 style="font-size:32px;font-weight:800;color:#1D1D1D;margin:0 0 16px">${ar ? "لوحة التحكم" : "Control panel"}</h1>
        <p style="font-size:18px;line-height:1.9;color:#4b4b57;margin:0">${ar
          ? "لوحة التحكم تحتاج تسجيل الدخول والخادم، فلا تعمل في نسخة HTML هذه. كل الصفحات الأخرى متاحة للتصفح."
          : "The control panel needs sign-in and the server, so it does not work in this HTML copy. Every other page can be browsed."}</p>
      </section>`;
      if (roadmap) {
        // The roadmap keeps its own styles inside a frame, so it looks the same as in the control panel.
        const box = document.createElement("section");
        box.setAttribute("style", "max-width:1180px;margin:0 auto;padding:0 16px 64px");
        box.innerHTML = `<h2 style="font-size:24px;font-weight:800;color:#2D13EA;margin:0 0 14px">${ar ? "خارطة الطريق" : "Roadmap"}</h2>`;
        const frame = document.createElement("iframe");
        frame.title = ar ? "خارطة الطريق" : "Roadmap";
        frame.setAttribute("srcdoc", roadmap);
        frame.setAttribute("onload", "try{this.style.height=this.contentDocument.body.scrollHeight+8+'px'}catch(e){}");
        frame.setAttribute("style", "width:100%;height:3800px;border:1px solid #E5E3F0;border-radius:18px;background:#fff");
        box.appendChild(frame);
        main.querySelector("section").setAttribute("style", "max-width:720px;margin:0 auto;padding:56px 24px 32px;text-align:center");
        main.appendChild(box);
      }
    }

    // Language switch: plain links to the same page in the other language.
    document.querySelectorAll("[role=group] button[lang]").forEach((b) => {
      const a = document.createElement("a");
      a.className = b.className;
      a.setAttribute("lang", b.getAttribute("lang"));
      a.innerHTML = b.innerHTML;
      const target = b.getAttribute("lang") === locale ? route : route.replace(new RegExp(`^/${locale}`), `/${other}`);
      a.setAttribute("href", target);
      if (b.getAttribute("aria-pressed") === "true") a.setAttribute("aria-current", "true");
      b.replaceWith(a);
    });

    // Phone menu button: handled by assets/static.js.
    document.querySelectorAll("button[aria-controls=mobile-nav]").forEach((b) => b.setAttribute("data-static-menu", ""));

    // Omantel Lab: keep search and category filter (static.js); sorting needs the server data.
    document.querySelectorAll("select").forEach((s) => {
      if ([...s.options].some((o) => o.value === "priceAsc")) s.closest("label")?.remove();
    });

    // Forms send data to the server: show a clear note instead.
    document.querySelectorAll("form").forEach((f) => {
      if (f.closest("header")) return;
      const note = document.createElement("p");
      note.setAttribute("data-static-note", "");
      note.textContent =
        locale === "ar"
          ? "هذه نسخة HTML ثابتة من المنصة، والإرسال من هذا النموذج غير متاح فيها."
          : "This is a static HTML copy of the platform; this form cannot be sent from it.";
      note.setAttribute("style", "margin:0 0 16px;padding:12px 16px;border-radius:14px;background:#FFF3E8;border:1px solid #FFD9B8;color:#7a3a00;font-weight:600");
      f.parentNode.insertBefore(note, f);
      f.querySelectorAll("button[type=submit], input[type=submit]").forEach((b) => b.setAttribute("disabled", ""));
      f.setAttribute("onsubmit", "return false");
    });

    // Motion leaves elements that have not been scrolled into view hidden; show everything.
    document.querySelectorAll("[style]").forEach((el) => {
      const s = el.getAttribute("style");
      if (/opacity:\s*0(?![.\d])/.test(s) && !el.closest("[data-static-heritage]")) {
        el.setAttribute("style", s.replace(/opacity:\s*0(?![.\d])/g, "opacity:1").replace(/transform:[^;]+;?/g, ""));
      }
    });

    return "<!DOCTYPE html>\n" + document.documentElement.outerHTML;
  }, { route, roadmap });
}

async function crawl() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "no-preference",
    // QR codes are built from the request host; point them at the address of the published copy.
    extraHTTPHeaders: PUBLIC ? { "x-forwarded-host": PUBLIC.host, "x-forwarded-proto": PUBLIC.protocol.replace(":", "") } : {},
  });
  const queue = ONLY ? [...ONLY] : ["/ar", "/en"];
  const seen = new Set(queue);
  let active = 0;

  await new Promise((resolve) => {
    const next = () => {
      if (!queue.length && !active) return resolve();
      while (active < CONCURRENCY && queue.length) {
        const route = queue.shift();
        active++;
        (async () => {
          const page = await ctx.newPage();
          try {
            const src = ADMIN_STUB.test(route) ? route.replace(/admin$/, "about") : route;
            await page.goto(BASE + src, { waitUntil: "networkidle", timeout: 90000 });
            const links = await page.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => a.href));
            for (const l of links) {
              let u;
              try { u = new URL(l); } catch { continue; }
              if (u.origin !== ORIGIN) continue;
              const p = u.pathname.replace(/\/+$/, "") || "/";
              if (!ONLY && isPage(p) && !seen.has(p)) { seen.add(p); queue.push(p); }
            }
            if (/\/heritage-screen$/.test(route)) await captureHeritage(page);
            else {
              await scrollThrough(page);
              await capture3d(page, route);
            }
            pages.set(route, await cleanDom(page, route));
            log("page", route, `(${pages.size} done, ${queue.length} waiting)`);
          } catch (e) {
            log("FAILED", route, e.message.split("\n")[0]);
          } finally {
            await page.close();
            active--;
            next();
          }
        })();
      }
    };
    next();
  });
  await browser.close();
}

/* --------------------------------------------------------------- assets */

async function download(sitePath) {
  if (assets.has(sitePath)) return assets.get(sitePath);
  let local;
  if (sitePath === "/api/export") local = "downloads/omantel-lab.xlsx";
  else local = decodeURIComponent(sitePath.split("?")[0]).replace(/^\/+/, "");
  assets.set(sitePath, local);
  const dest = path.join(OUT, local);
  if (fs.existsSync(dest)) return local;
  const res = await fetch(BASE + sitePath);
  if (!res.ok) {
    log("missing asset", sitePath, res.status);
    return local;
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  let buf = Buffer.from(await res.arrayBuffer());
  if (/\.css$/i.test(local)) buf = Buffer.from(await rewriteCss(buf.toString("utf8"), local));
  fs.writeFileSync(dest, buf);
  return local;
}

async function rewriteCss(css, cssFile) {
  const urls = [...css.matchAll(/url\((['"]?)([^)'"]+)\1\)/g)].map((m) => m[2]).filter((u) => u.startsWith("/"));
  for (const u of new Set(urls)) {
    const local = await download(u);
    css = css.split(u).join(rel(cssFile, local));
  }
  return css;
}

/** Map one URL found in a page to its local relative form. */
async function mapUrl(raw, fromFile, exported) {
  if (!raw) return raw;
  let u = raw.trim().replace(/&amp;/g, "&");
  if (u.startsWith(ORIGIN)) u = u.slice(ORIGIN.length) || "/";
  // Absolute links the site builds from its own address (metadata, social images).
  if (/^https?:\/\/localhost(:\d+)?/.test(u)) u = u.replace(/^https?:\/\/localhost(:\d+)?/, "") || "/";
  if (!u.startsWith("/") || u.startsWith("//")) return raw; // external, mailto:, tel:, #, data:
  if (u.startsWith("/__static__/")) return rel(fromFile, u.slice("/__static__/".length));
  if (u.startsWith("/_next/image")) {
    const orig = new URL(u, ORIGIN).searchParams.get("url");
    return mapUrl(orig, fromFile, exported);
  }
  const [pathPart, hash = ""] = u.split("#");
  const p = pathPart.split("?")[0].replace(/\/+$/, "") || "/";
  if (p === "/") return rel(fromFile, "index.html") + (hash ? "#" + hash : "");
  if (isPage(p)) {
    if (!exported.has(p)) return "#";
    return rel(fromFile, fileForRoute(p)) + (hash ? "#" + hash : "");
  }
  if (p.startsWith("/api/") && p !== "/api/export") return "#";
  return rel(fromFile, await download(pathPart));
}

const isUrlContent = (v) => v.startsWith("/") || /^https?:\/\/localhost(:\d+)?\//.test(v);

async function rewritePage(route, html, exported) {
  const file = fileForRoute(route);
  // Next.js serves optimised copies; the static copy uses the original files.
  html = html.replace(/\s(srcset|sizes|imagesrcset|imagesizes)="[^"]*"/g, "");
  // Canonical and language-alternate links name the live site's address; the copy has none.
  html = html.replace(/<link rel="(?:canonical|alternate)"[^>]*>/g, "");
  const attr = /(\s(?:href|src|poster|content|data-src))="([^"]*)"/g;
  const jobs = [];
  html.replace(attr, (m, a, v) => {
    if (a.trim() === "content" && !isUrlContent(v)) return m;
    jobs.push(v);
    return m;
  });
  const mapped = new Map();
  for (const v of new Set(jobs)) mapped.set(v, await mapUrl(v, file, exported));
  html = html.replace(attr, (m, a, v) => (a.trim() === "content" && !isUrlContent(v) ? m : `${a}="${mapped.get(v) ?? v}"`));
  // Inline style url(...)
  const styleUrls = [...html.matchAll(/url\((?:&quot;|['"])?(\/[^)'"&]+)(?:&quot;|['"])?\)/g)].map((m) => m[1]);
  for (const u of new Set(styleUrls)) html = html.split(u).join(await mapUrl(u, file, exported));

  const assetsRel = rel(file, "assets/static.js").replace(/static\.js$/, "");
  html = html.replace("</head>", `<link rel="stylesheet" href="${assetsRel}static.css"></head>`);
  const v3d = html.includes("data-viewer3d=") ? `<script src="${assetsRel}viewer3d.js"></script>` : "";
  html = html.replace("</body>", `${v3d}<script src="${assetsRel}static.js"></script></body>`);
  fs.mkdirSync(path.join(OUT, path.dirname(file)), { recursive: true });
  fs.writeFileSync(path.join(OUT, file), html);
}

/* ---------------------------------------------------------------- write */

const STATIC_CSS = `[data-static-hidden]{display:none!important}
#static-mobile-nav{border-top:1px solid #e5e5ee;background:#fff;padding:12px 16px}
#static-mobile-nav ul{list-style:none;margin:0;padding:0;display:grid;gap:4px}
#static-mobile-nav a{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;font-weight:500;color:#1D1D1D}
#static-mobile-nav a[aria-current=page]{background:#EEEBFF;color:#2D13EA}
[data-static-heritage]{transition:opacity .9s ease}
.static-lightbox{position:fixed;inset:0;z-index:100;background:rgba(10,8,20,.92);display:grid;place-items:center;cursor:zoom-out}
.static-lightbox img{max-width:94vw;max-height:92vh;object-fit:contain}
@media (min-width:1440px){#static-mobile-nav{display:none}}
`;

const STATIC_JS = `/* Replaces the interactive parts that needed the server. Plain JavaScript, no libraries. */
(function () {
  var norm = function (s) {
    return (s || "").toLowerCase().normalize("NFKD").replace(/[\\u064B-\\u0652]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
  };

  // Phone menu: show the same links as the desktop bar.
  var btn = document.querySelector("[data-static-menu]");
  var desk = document.querySelector("header nav ul");
  if (btn && desk) {
    var nav = document.createElement("nav");
    nav.id = "static-mobile-nav";
    nav.setAttribute("data-static-hidden", "");
    nav.innerHTML = "<ul>" + desk.innerHTML + "</ul>";
    btn.closest("header").appendChild(nav);
    btn.addEventListener("click", function () {
      var open = nav.hasAttribute("data-static-hidden");
      if (open) nav.removeAttribute("data-static-hidden"); else nav.setAttribute("data-static-hidden", "");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Omantel Lab: search and category filter.
  var search = document.querySelector("input[type=search]");
  var chips = document.querySelectorAll("[role=group] > button[aria-pressed]");
  var grid = search && document.querySelector("main ul.grid");
  if (search && grid) {
    var cards = Array.prototype.slice.call(grid.children);
    var counter = document.querySelector("[aria-live=polite]");
    var current = null;
    var apply = function () {
      var words = norm(search.value.trim()).split(/\\s+/).filter(Boolean);
      var shown = 0;
      cards.forEach(function (li) {
        var cat = (li.querySelector("p") || {}).textContent || "";
        var hay = norm(li.textContent);
        var ok = (!current || cat.trim() === current) && words.every(function (w) { return hay.indexOf(w) >= 0; });
        li.style.display = ok ? "" : "none";
        if (ok) shown++;
      });
      if (counter) counter.textContent = counter.textContent.replace(/\\d+/, shown);
    };
    search.addEventListener("input", apply);
    chips.forEach(function (c, k) {
      c.addEventListener("click", function () {
        current = k === 0 ? null : c.childNodes[0].textContent.trim();
        chips.forEach(function (o) {
          var on = o === c;
          o.setAttribute("aria-pressed", on ? "true" : "false");
          ["border-navy", "bg-navy", "text-white"].forEach(function (x) { o.classList.toggle(x, on); });
          ["border-line", "bg-surface", "text-navy"].forEach(function (x) { o.classList.toggle(x, !on); });
        });
        apply();
      });
    });
  }

  // Photo galleries: thumbnails switch the main photo; the main photo opens full size.
  document.querySelectorAll("button[aria-current]").forEach(function (t) {
    var list = t.closest("ul");
    var root = list && list.parentElement;
    var main = root && root.querySelector("button.cursor-zoom-in img");
    if (!main) return;
    t.addEventListener("click", function () {
      var img = t.querySelector("img");
      if (img) main.src = img.src;
      list.querySelectorAll("button[aria-current]").forEach(function (o) { o.setAttribute("aria-current", o === t ? "true" : "false"); });
    });
  });
  document.querySelectorAll("button.cursor-zoom-in").forEach(function (b) {
    b.addEventListener("click", function () {
      var img = b.querySelector("img");
      if (!img) return;
      var box = document.createElement("div");
      box.className = "static-lightbox";
      box.innerHTML = '<img alt="">';
      box.firstChild.src = img.src;
      box.addEventListener("click", function () { box.remove(); });
      document.body.appendChild(box);
    });
  });

  // Home slideshow: cross-fade the background photos.
  document.querySelectorAll("div").forEach(function (d) {
    var imgs = Array.prototype.filter.call(d.children, function (c) { return c.tagName === "IMG" && c.classList.contains("transition-opacity"); });
    if (imgs.length < 2) return;
    var i = 0;
    setInterval(function () {
      imgs[i].classList.replace("opacity-100", "opacity-0");
      i = (i + 1) % imgs.length;
      imgs[i].classList.replace("opacity-0", "opacity-100");
    }, 6000);
  });

  // «إرث وطن» screen: play the saved slides.
  var stage = document.querySelector("[data-static-heritage]");
  var slides = document.querySelectorAll("template[data-static-slide]");
  if (stage && slides.length) {
    var k = 0;
    var dur = function (n) { return n === 0 ? 9000 : n === slides.length - 1 ? 12000 : 15000; };
    var show = function (n) {
      stage.style.opacity = "0";
      setTimeout(function () {
        stage.innerHTML = slides[n].innerHTML;
        stage.style.opacity = "1";
      }, 500);
    };
    var tick = function () {
      setTimeout(function () { k = (k + 1) % slides.length; show(k); tick(); }, dur(k));
    };
    tick();
    stage.addEventListener("click", function () {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {});
    });
  }
  // The 3D viewer (assets/viewer3d.js, only on device pages) starts here, after the page is in place.
  if (window.__v3d) window.__v3d.mount();
})();
`;

const README = (count) => `# أصول عُمانتل — نسخة HTML

نسخة ثابتة من صفحات المنصة العامة بالعربي والإنجليزي (${count} صفحة)، تشتغل بدون خادم.

## الفتح
- افتحي ملف index.html في هذا المجلد بالضغط عليه مرتين، ويفتح الموقع في المتصفح.
- أو ارفعي المجلد كاملًا على أي استضافة ملفات ثابتة (مثل GitHub Pages أو Netlify أو أي سيرفر)، ويشتغل كما هو.

## التعديل بنفسك
- كل صفحة ملف index.html داخل مجلد باسمها، مثلًا:
  - ar/index.html: الصفحة الرئيسية بالعربي.
  - ar/outlets/index.html: مقترح الصالات.
  - ar/museum/<القطعة>/index.html: صفحة كل قطعة في المتحف.
  - ar/equipment/<الجهاز>/index.html: صفحة كل جهاز في لاب عُمانتل.
  - النسخ الإنجليزية في مجلد en بنفس الترتيب.
- افتحي الملف بأي محرر نصوص (مثل VS Code أو Notepad)، وابحثي عن النص اللي تبين تغيّرينه، وعدّليه واحفظي.
- الصور والفيديوهات في مجلداتها (museum، heritage، media، وغيرها). لتغيير صورة، ضعي صورة جديدة بنفس الاسم مكان القديمة.
- النص الواحد (مثل الشريط العلوي والتذييل) مكرر في كل صفحة، فإذا غيّرتيه غيّريه في كل الملفات (البحث والاستبدال في VS Code يسويها مرة وحدة).

## تصدير نسخة جديدة بعد التعديلات الكبيرة
النسخة هذي تنطلع من كود المنصة. أي تعديل كبير (صفحة جديدة، قطع جديدة في المتحف، أجهزة جديدة) يُسوّى في الكود، ثم تُطلع نسخة جديدة بالأمر:

    npm run build && npm start
    npm run export:html

## ما لا يعمل في النسخة الثابتة
- لوحة التحكم.
- إرسال طلب الشراء، وإرسال مساهمات الموظفين (عليها ملاحظة واضحة في الصفحة).
- ترتيب الأجهزة في لاب عُمانتل (البحث والتصنيفات تشتغل).
- النماذج ثلاثية الأبعاد صارت صورًا ثابتة.
`;

(async () => {
  if (!ONLY) fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  log("crawling", BASE);
  await crawl();
  // With --only, links may point at pages exported earlier: count every page already in the folder.
  const exported = new Set(pages.keys());
  if (ONLY) {
    const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.name === "index.html" && dir !== OUT) exported.add("/" + path.relative(OUT, dir).split(path.sep).join("/"));
    });
    walk(OUT);
  }
  log("rewriting", exported.size, "pages");
  for (const [route, html] of pages) await rewritePage(route, html, exported);
  fs.mkdirSync(path.join(OUT, "assets"), { recursive: true });
  fs.writeFileSync(path.join(OUT, "assets/static.css"), STATIC_CSS);
  fs.writeFileSync(path.join(OUT, "assets/static.js"), STATIC_JS);
  require("child_process").execFileSync(process.execPath, [path.join(__dirname, "viewer3d-static/build.cjs"), "--out", path.join(OUT, "assets/viewer3d.js")], { stdio: "inherit" });
  fs.writeFileSync(
    path.join(OUT, "index.html"),
    '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=ar/index.html"><title>أصول عُمانتل</title></head><body><a href="ar/index.html">أصول عُمانتل</a> · <a href="en/index.html">Omantel Assets</a></body></html>\n',
  );
  if (!ONLY) fs.writeFileSync(path.join(OUT, "README.md"), README(exported.size));
  log("done:", exported.size, "pages,", assets.size, "files →", OUT);
})();
