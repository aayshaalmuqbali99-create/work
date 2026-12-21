#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Turn a static export (from export-html.cjs) into ONE self-contained .html file:
 * every page, image, video, font and style is inside it, so it opens with a double-click
 * in any browser, offline, and can be sent as a single file.
 *
 * Pages are switched in place with #/route links. Images are re-encoded (WebP, max 1400px)
 * to keep the file small; videos and the Excel download are embedded as they are.
 *
 * Usage: node scripts/single-html.cjs --src export/omantel-html --out export/omantel-platform.html
 */
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const { execFileSync } = require("child_process");
const sharp = require("sharp");

const arg = (name, def) => {
  const i = process.argv.indexOf("--" + name);
  return i > -1 ? process.argv[i + 1] : def;
};
const SRC = path.resolve(arg("src", "export/omantel-html"));
const OUT = path.resolve(arg("out", "export/omantel-platform.html"));
const MAX = Number(arg("max", "1400"));
const Q = Number(arg("quality", "72"));
const VCRF = Number(arg("video-crf", "0")); // 0 keeps videos as they are; e.g. 30 makes them smaller
const HOME = "/ar";

const MIME = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif", ".svg": "image/svg+xml", ".mp4": "video/mp4", ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ".woff2": "font/woff2", ".pdf": "application/pdf" };
const RASTER = new Set([".jpg", ".jpeg", ".png", ".webp"]);

// 1) pages
const pages = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name === "index.html" && dir !== SRC) pages.push(p);
  }
})(SRC);
const routeOf = (file) => "/" + path.relative(SRC, path.dirname(file)).split(path.sep).join("/");
const routes = new Set(pages.map(routeOf));

// 2) assets
const assets = []; // { file, mime }
const assetIndex = new Map();
const assetToken = (abs) => {
  if (!assetIndex.has(abs)) {
    assetIndex.set(abs, assets.length);
    assets.push({ file: abs, mime: MIME[path.extname(abs).toLowerCase()] || "application/octet-stream" });
  }
  return "§A" + assetIndex.get(abs) + "§";
};

const rewriteUrl = (value, pageDir) => {
  if (!value || /^(https?:|mailto:|tel:|data:|javascript:|#|blob:)/i.test(value)) return value;
  const [pathPart] = value.split(/[?#]/);
  if (!pathPart) return value;
  const abs = path.resolve(pageDir, decodeURIComponent(pathPart));
  if (!abs.startsWith(SRC)) return value;
  const target = fs.existsSync(abs) && fs.statSync(abs).isDirectory() ? path.join(abs, "index.html") : abs;
  if (path.basename(target) === "index.html") {
    const r = target === path.join(SRC, "index.html") ? HOME : routeOf(target);
    return routes.has(r) ? "#" + r : value;
  }
  if (fs.existsSync(target)) return assetToken(target);
  return value;
};

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`));
  return m ? m[1] : "";
};

const P = {};
for (const file of pages) {
  const html = fs.readFileSync(file, "utf8");
  const pageDir = path.dirname(file);
  const htmlTag = (html.match(/<html[^>]*>/) || [""])[0];
  const bodyTag = (html.match(/<body[^>]*>/) || [""])[0];
  let body = html.slice(html.indexOf(bodyTag) + bodyTag.length, html.lastIndexOf("</body>"));
  body = body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  body = body.replace(/\s(src|href|poster)="([^"]*)"/g, (m, a, v) => ` ${a}="${rewriteUrl(v, pageDir)}"`);
  body = body.replace(/url\((['"]?)([^)'"]+)\1\)/g, (m, q, v) => (v.startsWith("#") ? m : `url(${q}${rewriteUrl(v, pageDir)}${q})`));
  P[routeOf(file)] = {
    t: ((html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || "").trim(),
    l: attr(htmlTag, "lang"),
    d: attr(htmlTag, "dir"),
    c: attr(htmlTag, "class"),
    s: attr(htmlTag, "style"),
    bc: attr(bodyTag, "class"),
    b: body,
  };
}

// 3) styles: every stylesheet used by the pages, fonts inlined
const cssFiles = new Set();
for (const file of pages) {
  const html = fs.readFileSync(file, "utf8");
  for (const m of html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)) cssFiles.add(path.resolve(path.dirname(file), m[1]));
}
let css = "";
for (const f of cssFiles) {
  css += fs.readFileSync(f, "utf8").replace(/url\(([^)]+)\)/g, (m, v) => {
    const clean = v.replace(/['"]/g, "");
    if (clean.startsWith("data:") || clean.startsWith("#")) return m;
    const abs = path.resolve(path.dirname(f), clean.split(/[?#]/)[0]);
    if (!fs.existsSync(abs)) return m;
    return `url(data:${MIME[path.extname(abs)] || "application/octet-stream"};base64,${fs.readFileSync(abs).toString("base64")})`;
  }) + "\n";
}
css += "\n#sh-loading{position:fixed;inset:0;display:grid;place-items:center;font:600 18px system-ui;color:#2D13EA;background:#F6F6F8}";

const staticJs = fs.readFileSync(path.join(SRC, "assets/static.js"), "utf8");
// The real 3D viewer (React + three.js), included once and started by static.js on device pages.
const v3dFile = path.join(SRC, "assets/viewer3d.js");
const viewer3dJs = fs.existsSync(v3dFile) ? fs.readFileSync(v3dFile, "utf8").replace(/<\/script/gi, "<\\/script") : "";

const RUNTIME = `
(async function(){
  // Pages are stored gzipped (they repeat the same header and footer), then unpacked here.
  var gz = Uint8Array.from(atob(document.getElementById("sh-pages").textContent), function(c){ return c.charCodeAt(0); });
  var P = JSON.parse(await new Response(new Blob([gz]).stream().pipeThrough(new DecompressionStream("gzip"))).text());
  var cache = {};
  function url(i){
    if (cache[i]) return cache[i];
    var el = document.getElementById("sh-a" + i);
    var bin = atob(el.textContent), n = bin.length, u8 = new Uint8Array(n);
    for (var k = 0; k < n; k++) u8[k] = bin.charCodeAt(k);
    return (cache[i] = URL.createObjectURL(new Blob([u8], { type: el.getAttribute("data-type") })));
  }
  var timers = [], st = window.setTimeout, si = window.setInterval;
  // Only the page script's own timers are tracked, so they stop when the page changes.
  function tST(){ var id = st.apply(window, arguments); timers.push(id); return id; }
  function tSI(){ var id = si.apply(window, arguments); timers.push(id); return id; }
  function clearTimers(){ timers.forEach(function(id){ clearTimeout(id); clearInterval(id); }); timers = []; }
  function runStatic(){ var setTimeout = tST, setInterval = tSI; try { ${staticJs.replace(/<\/script/gi, "<\\/script")} } catch (e) { console.error(e); } }
  function render(){
    var r = decodeURIComponent((location.hash || "").replace(/^#/, "")) || "${HOME}";
    if (r.length > 1) r = r.replace(/\\/+$/, "");
    var p = P[r];
    if (!p) { r = "${HOME}"; p = P[r]; }
    clearTimers();
    if (window.__v3d) window.__v3d.unmount();
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function(){});
    var h = document.documentElement;
    h.lang = p.l || "ar"; h.dir = p.d || "rtl"; h.className = p.c || ""; h.setAttribute("style", p.s || "");
    document.body.className = p.bc || "";
    document.body.innerHTML = p.b.replace(/§A(\\d+)§/g, function(m, i){ return url(+i); });
    document.title = p.t;
    window.scrollTo(0, 0);
    runStatic();
  }
  document.addEventListener("click", function(e){
    var a = e.target.closest && e.target.closest("a[href^='#']");
    if (!a) return;
    var href = a.getAttribute("href");
    if (href.indexOf("#/") === 0) return;
    e.preventDefault();
    var t = document.getElementById(href.slice(1));
    if (t) t.scrollIntoView({ behavior: "smooth" });
  });
  window.addEventListener("hashchange", render);
  render();
})();
`;

(async () => {
  const parts = [];
  let bytes = 0;
  for (let i = 0; i < assets.length; i++) {
    const a = assets[i];
    let buf = fs.readFileSync(a.file);
    let mime = a.mime;
    const ext = path.extname(a.file).toLowerCase();
    if (RASTER.has(ext)) {
      try {
        const out = await sharp(buf).rotate().resize({ width: MAX, height: MAX, fit: "inside", withoutEnlargement: true }).webp({ quality: Q }).toBuffer();
        if (out.length < buf.length || ext === ".png") { buf = out; mime = "image/webp"; }
      } catch {
        /* keep the original bytes */
      }
    }
    if (ext === ".mp4" && VCRF) {
      // Re-encode videos smaller (same picture, lower bit rate); keep the original if that is not smaller.
      const tmp = path.join(require("os").tmpdir(), `sh-video-${i}.mp4`);
      try {
        execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", a.file, "-vf", "scale='min(1280,iw)':-2", "-c:v", "libx264", "-preset", "slow", "-crf", String(VCRF), "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", tmp]);
        const out = fs.readFileSync(tmp);
        if (out.length < buf.length) buf = out;
      } catch {
        /* keep the original video */
      } finally {
        fs.rmSync(tmp, { force: true });
      }
    }
    bytes += buf.length;
    parts.push(`<script type="text/plain" id="sh-a${i}" data-type="${mime}">${buf.toString("base64")}</script>`);
    if ((i + 1) % 100 === 0) console.log(`assets ${i + 1}/${assets.length}`);
  }
  const pagesGz = zlib.gzipSync(JSON.stringify(P), { level: 9 }).toString("base64");
  const first = P[HOME];
  const doc = `<!DOCTYPE html>
<html lang="${first.l}" dir="${first.d}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${first.t}</title>
<style>${css}</style>
<script type="text/plain" id="sh-pages">${pagesGz}</script>
${parts.join("\n")}
</head>
<body><div id="sh-loading">جاري فتح المنصة…</div>
${viewer3dJs ? `<script>${viewer3dJs}</script>` : ""}
<script>${RUNTIME}</script>
</body></html>
`;
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, doc);
  console.log(`${Object.keys(P).length} pages, ${assets.length} files (${(bytes / 1048576).toFixed(1)} MB) → ${OUT} (${(fs.statSync(OUT).size / 1048576).toFixed(1)} MB)`);
})();
