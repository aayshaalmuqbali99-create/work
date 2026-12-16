#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Package a static HTML export (from export-html.cjs) into an easy-to-open folder:
 *
 *   <out>/START.html        ← double-click this: a launcher with big buttons
 *   <out>/EDIT-GUIDE.html   ← how to edit text, swap images, and share
 *   <out>/site/…            ← the exported site itself, unchanged
 *
 * Usage: node scripts/package-html.cjs --src export/omantel-html --out export/omantel-platform
 */
const fs = require("fs");
const path = require("path");

const arg = (name, def) => {
  const i = process.argv.indexOf("--" + name);
  return i > -1 ? process.argv[i + 1] : def;
};
const SRC = path.resolve(arg("src", "export/omantel-html"));
const OUT = path.resolve(arg("out", "export/omantel-platform"));
if (!fs.existsSync(path.join(SRC, "ar/index.html"))) {
  console.error(`No export found in ${SRC} (missing ar/index.html). Run npm run export:html first.`);
  process.exit(1);
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.cpSync(SRC, path.join(OUT, "site"), { recursive: true, filter: (p) => path.basename(p) !== "README.md" || path.dirname(p) !== SRC });

const countDirs = (rel) => {
  const dir = path.join(OUT, "site", rel);
  if (!fs.existsSync(dir)) return 0;
  return fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory() && fs.existsSync(path.join(dir, e.name, "index.html"))).length;
};
const museum = countDirs("ar/museum");
const lab = countDirs("ar/equipment");
const today = new Date().toISOString().slice(0, 10);

const CSS = `
:root{--deep:#2D13EA;--gold:#FF7800;--ink:#1D1D1D;--dark:#0d0b14;--paper:#F6F5FB;--line:#E6E3F2;--muted:#6B6880}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:"Readex Pro","Segoe UI",Tahoma,system-ui,sans-serif;background:var(--paper);color:var(--ink);line-height:1.7}
.ltr{direction:ltr;unicode-bidi:isolate;display:inline-block}
.wrap{max-width:980px;margin:0 auto;padding:0 20px}
header{background:radial-gradient(900px 400px at 90% -20%,rgba(91,69,255,.6),transparent 60%),var(--dark);color:#fff;padding:48px 0 56px}
header small{color:#FFB066;font-size:14px}
header h1{font-size:clamp(28px,5vw,44px);margin:8px 0 6px}
header p{color:#CFCBE6}
a{color:var(--deep)}
code{background:#ECE9FF;color:var(--deep);padding:1px 7px;border-radius:6px;font-family:ui-monospace,Consolas,monospace;font-size:.92em;direction:ltr;unicode-bidi:isolate;display:inline-block}
footer{color:var(--muted);font-size:13px;text-align:center;padding:36px 0 48px}
`;

const START = `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>افتح المنصة · أصول عُمانتل</title>
<style>${CSS}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin:-30px 0 26px}
.btn{display:flex;flex-direction:column;gap:6px;text-decoration:none;color:var(--ink);background:#fff;border:1px solid var(--line);border-radius:20px;padding:22px;box-shadow:0 20px 40px -30px rgba(45,19,234,.5);transition:transform .15s,box-shadow .15s}
.btn:hover{transform:translateY(-3px);box-shadow:0 26px 50px -28px rgba(45,19,234,.6)}
.btn b{font-size:19px;color:var(--deep)}
.btn span{font-size:14px;color:var(--muted)}
.btn.main{background:var(--deep);border-color:var(--deep)}
.btn.main b,.btn.main span{color:#fff}
.btn.gold{background:var(--gold);border-color:var(--gold)}
.btn.gold b,.btn.gold span{color:#fff}
.stats{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px}
.stat{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15);border-radius:12px;padding:8px 14px;font-size:14px}
.note{background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px 20px;font-size:15px;color:#3a3750}
</style></head>
<body>
<header><div class="wrap">
  <small>نسخة HTML · تشتغل بدون إنترنت</small>
  <h1>أصول عُمانتل</h1>
  <p>اختاري الصفحة اللي تبين تفتحينها.</p>
  <div class="stats"><span class="stat">متحف عُمانتل: ${museum} قطعة</span><span class="stat">لاب عُمانتل: ${lab} جهاز</span><span class="stat">تاريخ النسخة: <span class="ltr">${today}</span></span></div>
</div></header>
<main class="wrap">
  <div class="grid">
    <a class="btn main" href="site/ar/index.html"><b>المنصة بالعربي</b><span>الصفحة الرئيسية</span></a>
    <a class="btn" href="site/en/index.html"><b class="ltr">English</b><span>The platform in English</span></a>
    <a class="btn" href="site/ar/museum/index.html"><b>متحف عُمانتل</b><span>${museum} قطعة للعرض</span></a>
    <a class="btn" href="site/ar/equipment/index.html"><b>لاب عُمانتل</b><span>${lab} جهاز للبيع أو التبرع</span></a>
    <a class="btn" href="site/ar/heritage-screen/index.html"><b>شاشة إرث وطن</b><span>العرض المخصص لشاشات الصالات</span></a>
    <a class="btn" href="site/ar/outlets/index.html"><b>مقترح الصالات</b><span>الفكرة والفيديو التوضيحي</span></a>
    <a class="btn gold" href="EDIT-GUIDE.html"><b>دليل التعديل</b><span>كيف تغيّرين نص أو صورة</span></a>
  </div>
  <p class="note">💡 للوصول السريع: كليك يمين على <code>START.html</code> ← «إنشاء اختصار» (في الماك: «إنشاء اسم مستعار») وحطي الاختصار على سطح المكتب. لا تنقلين الملف نفسه خارج المجلد، لأنه يحتاج مجلد <code>site</code> اللي جنبه.</p>
</main>
<footer>أصول عُمانتل · نسخة ثابتة من المنصة</footer>
</body></html>
`;

const GUIDE = `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>دليل التعديل · أصول عُمانتل</title>
<style>${CSS}
main{padding:34px 0}
section{background:#fff;border:1px solid var(--line);border-radius:20px;padding:24px 26px;margin-bottom:18px}
h2{font-size:21px;color:var(--deep);margin-bottom:10px}
ol,ul{padding-right:22px}
li{margin:6px 0}
table{width:100%;border-collapse:collapse;font-size:15px;margin-top:6px}
td{padding:9px 6px;border-bottom:1px solid var(--line);vertical-align:top}
td:first-child{width:44%}
.warn{background:#FFF4EA;border-color:#FFD2AA}
.back{display:inline-block;margin-top:14px;color:#fff;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);padding:6px 14px;border-radius:99px;text-decoration:none;font-size:14px}
</style></head>
<body>
<header><div class="wrap">
  <small>أصول عُمانتل</small>
  <h1>دليل التعديل</h1>
  <p>كل صفحة في المنصة ملف عادي تقدرين تفتحينه وتعدّلينه بنفسك.</p>
  <a class="back" href="START.html">→ رجوع لصفحة البداية</a>
</div></header>
<main class="wrap">

<section>
  <h2>١. وين ألقى الصفحات؟</h2>
  <p>كل الموقع داخل مجلد <code>site</code>. كل صفحة ملف اسمه <code>index.html</code> داخل مجلد باسمها:</p>
  <table>
    <tr><td><code>site/ar/index.html</code></td><td>الصفحة الرئيسية بالعربي</td></tr>
    <tr><td><code>site/ar/museum/…/index.html</code></td><td>صفحة كل قطعة في المتحف (اسم المجلد = اسم القطعة بالإنجليزي)</td></tr>
    <tr><td><code>site/ar/equipment/…/index.html</code></td><td>صفحة كل جهاز في لاب عُمانتل</td></tr>
    <tr><td><code>site/ar/outlets/index.html</code></td><td>مقترح الصالات</td></tr>
    <tr><td><code>site/ar/about/index.html</code></td><td>عن المنصة</td></tr>
    <tr><td><code>site/en/…</code></td><td>نفس الصفحات بالإنجليزي، بنفس الترتيب</td></tr>
  </table>
</section>

<section>
  <h2>٢. تعديل نص</h2>
  <ol>
    <li>افتحي ملف الصفحة بمحرر نصوص: <b>Notepad</b> في ويندوز، أو <b>TextEdit</b> في الماك، أو الأفضل <b class="ltr">VS Code</b> (مجاني).<br>في ويندوز: كليك يمين على الملف ← «فتح باستخدام» ← <b>Notepad</b>.</li>
    <li>اضغطي <code>Ctrl + F</code> (أو <code>⌘ + F</code> في الماك) وابحثي عن النص اللي تبين تغيّرينه.</li>
    <li>غيّري الكلام بس، ولا تلمسين الأشياء اللي بين علامتي <code>&lt; &gt;</code>.</li>
    <li>احفظي (<code>Ctrl + S</code>)، وحدّثي الصفحة في المتصفح (<code>F5</code>) وتشوفين التعديل.</li>
  </ol>
</section>

<section>
  <h2>٣. تغيير صورة</h2>
  <ol>
    <li>الصور في مجلدات داخل <code>site</code>: صور المتحف في <code>site/museum</code>، وصور أجهزة اللاب في <code>site/devices</code>، وصور إرث وطن والصالات في <code>site/heritage</code>.</li>
    <li>جهّزي الصورة الجديدة وسمّيها <b>بنفس اسم الصورة القديمة بالضبط</b> (ونفس الامتداد، مثل <code>.jpg</code>).</li>
    <li>حطيها مكان القديمة (استبدال)، وحدّثي الصفحة.</li>
  </ol>
</section>

<section>
  <h2>٤. نص يتكرر في كل الصفحات</h2>
  <p>الشريط العلوي والتذييل مكررين في كل صفحة. لتغييرهم مرة وحدة في كل الملفات، افتحي مجلد <code>site</code> في <b class="ltr">VS Code</b>، واضغطي <code>Ctrl + Shift + H</code> (بحث واستبدال في كل الملفات)، واكتبي النص القديم والجديد، ثم «استبدال الكل».</p>
</section>

<section>
  <h2>٥. مشاركة النسخة</h2>
  <ul>
    <li><b>على جهاز ثاني:</b> اضغطي المجلد كامل (ZIP) وأرسليه، والطرف الثاني يفك الضغط ويفتح <code>START.html</code>.</li>
    <li><b>على الإنترنت:</b> ارفعي محتوى مجلد <code>site</code> على أي استضافة ملفات ثابتة، ويشتغل كما هو.</li>
  </ul>
</section>

<section class="warn">
  <h2>٦. أشياء ما تشتغل في هذي النسخة</h2>
  <ul>
    <li>لوحة التحكم وتسجيل الدخول.</li>
    <li>إرسال طلب الشراء أو التبرع، وإرسال مساهمات الموظفين (عليها ملاحظة واضحة في الصفحة).</li>
    <li>ترتيب الأجهزة في لاب عُمانتل. البحث والتصنيفات تشتغل.</li>
    <li>إضافة قطعة أو جهاز جديد بصفحة كاملة: الأسهل تطلبين نسخة جديدة مصدّرة من كود المنصة.</li>
  </ul>
</section>

</main>
<footer>أصول عُمانتل · دليل التعديل</footer>
</body></html>
`;

fs.writeFileSync(path.join(OUT, "START.html"), START);
fs.writeFileSync(path.join(OUT, "EDIT-GUIDE.html"), GUIDE);
fs.writeFileSync(
  path.join(OUT, "READ-ME.txt"),
  "افتحي ملف START.html (اضغطي عليه مرتين) ويفتح لك الموقع.\r\nدليل التعديل: EDIT-GUIDE.html\r\n\r\nDouble-click START.html to open the platform.\r\nEditing guide: EDIT-GUIDE.html\r\n",
);
console.log(`Packaged → ${OUT} (museum ${museum}, lab ${lab})`);
