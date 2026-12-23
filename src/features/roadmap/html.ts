import { ROADMAP, type Phase } from "./data";

/** The roadmap as one self-contained HTML page (shown in the control panel and downloadable). */
export function roadmapHtml(locale: "ar" | "en"): string {
  const R = ROADMAP;
  const ar = locale === "ar";
  const L = (t: { ar: string; en: string }) => esc(ar ? t.ar : t.en);
  const day = 86400000;
  const t0 = Date.parse(R.start);
  const t1 = Date.parse(R.end);
  const span = t1 - t0;
  const pct = (d: string) => (((Date.parse(d) - t0) / span) * 100).toFixed(2);
  const fmt = (d: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) =>
    new Intl.DateTimeFormat(ar ? "ar-OM-u-nu-arab" : "en-GB", { ...opts, timeZone: "UTC" }).format(new Date(d));
  const weeks = (p: Phase) => Math.round((Date.parse(p.end) - Date.parse(p.start)) / day / 7);
  const num = (n: number) => (ar ? n.toLocaleString("ar-OM-u-nu-arab") : String(n));
  const s = {
    start: ar ? "البداية" : "Start",
    end: ar ? "اكتمال التنفيذ" : "Completion",
    dur: ar ? "المدة" : "Duration",
    durV: ar ? "٥ أشهر" : "5 months",
    appr: ar ? "الموافقات" : "Approvals",
    flow: ar ? "مسار العمل" : "How the work flows",
    plan: ar ? "الجدول الزمني" : "Timeline",
    phases: ar ? "المراحل بالتفصيل" : "Phases in detail",
    gates: ar ? "محطات الموافقة" : "Approval points",
    gatesLead: ar ? `كل محطة تحتاج موافقة ${esc(R.approver.ar)} قبل الانتقال إلى المرحلة التالية.` : `Each point needs approval from ${esc(R.approver.en)} before the next phase starts.`,
    internal: ar ? "الجهات الداخلية في عُمانتل" : "Internal teams at Omantel",
    external: ar ? "الجهات الخارجية" : "Outside bodies",
    projects: ar ? "المشاريع والأفكار التي تُسجّل أولاً" : "Projects and ideas to register first",
    notes: ar ? "ملاحظات" : "Notes",
    goal: ar ? "الهدف" : "Goal",
    who: ar ? "المسؤول" : "Owner",
    out: ar ? "المُخرج" : "Output",
    wk: ar ? "أسابيع" : "weeks",
    approver: ar ? "صاحب الموافقة" : "Approver",
    step: ar ? "المرحلة" : "Phase",
  };
  // Month boundaries (grid lines) and a label in the middle of each month's stretch.
  const months: { label: string; at: string; mid: string }[] = [];
  const first = new Date(t0);
  for (let m = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), 1)); m.getTime() < t1; m = new Date(Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + 1, 1))) {
    const a = Math.max(m.getTime(), t0);
    const b = Math.min(Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + 1, 1), t1);
    const iso = (x: number) => new Date(x).toISOString().slice(0, 10);
    months.push({ label: fmt(iso(m.getTime()), { month: "long" }), at: iso(a), mid: iso((a + b) / 2) });
  }
  const flow = [
    { t: ar ? "التسجيل" : "Register", d: ar ? "«فكرة» أو «أحسنت»" : "«Fikra» or «Ahsant»", c: "#2D13EA" },
    { t: ar ? "الجهات الداخلية" : "Internal teams", d: ar ? "الأمن السيبراني أولاً" : "Cyber security first", c: "#5B3CF0" },
    { t: ar ? "التنفيذ" : "Build", d: ar ? "استضافة معتمدة وتجربة" : "Approved hosting and pilot", c: "#FF7800" },
    { t: ar ? "الجهات الخارجية" : "Outside bodies", d: ar ? "الوزارات الثلاث" : "The three ministries", c: "#0E9F6E" },
    { t: ar ? "الإطلاق" : "Launch", d: fmt(R.end, { day: "numeric", month: "long" }), c: "#E11D74" },
  ];

  return `<!DOCTYPE html>
<html lang="${locale}" dir="${ar ? "rtl" : "ltr"}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${L(R.title)}</title>
<style>
:root{--blue:#2D13EA;--orange:#FF7800;--ink:#1D1D29;--muted:#5D5D70;--line:#E5E3F0;--bg:#F6F6FA;--card:#fff}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.75 "Segoe UI","Noto Sans Arabic",Tahoma,system-ui,sans-serif}
.wrap{max-width:1120px;margin:0 auto;padding:28px 20px 56px}
header{position:relative;overflow:hidden;border-radius:22px;background:linear-gradient(135deg,#1B0B9E,#2D13EA 55%,#5B3CF0);color:#fff;padding:34px 30px 28px}
header::after{content:"";position:absolute;inset-inline-end:-80px;top:-80px;width:280px;height:280px;border-radius:50%;background:radial-gradient(circle,#FF7800aa,transparent 70%)}
header .kicker{font-size:13px;font-weight:700;letter-spacing:.02em;color:#FFD2A8}
h1{margin:6px 0 10px;font-size:30px;line-height:1.35}
header p{margin:0;max-width:760px;color:#E7E4FF}
.facts{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px;position:relative;z-index:1}
.fact{background:#ffffff1f;border:1px solid #ffffff33;border-radius:14px;padding:8px 14px}
.fact b{display:block;font-size:12px;color:#FFD2A8;font-weight:600}
.fact span{font-weight:700}
section{margin-top:28px}
h2{font-size:20px;margin:0 0 14px;color:var(--blue);display:flex;align-items:center;gap:10px}
h2::before{content:"";width:6px;height:22px;border-radius:4px;background:var(--orange)}
.card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px}
.flow{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}
.flow div{position:relative;border-radius:16px;padding:14px;color:#fff;min-height:92px}
.flow b{display:block;font-size:16px}.flow small{opacity:.9}
.flow i{position:absolute;top:10px;inset-inline-end:12px;font-style:normal;font-weight:800;opacity:.35;font-size:26px}
.gantt{position:relative}
.ghead,.grow{display:grid;grid-template-columns:190px 1fr;align-items:center;gap:12px}
.ghead{color:var(--muted);font-size:12px;font-weight:600;margin-bottom:6px}
.track{position:relative;height:38px}
.months{position:relative;height:22px}
.months span{position:absolute;transform:translateX(${ar ? "50%" : "-50%"});white-space:nowrap}
.grid-lines{position:absolute;inset:0;pointer-events:none}
.grid-lines i{position:absolute;top:0;bottom:0;border-inline-start:1px dashed var(--line)}
.grow{padding:6px 0;border-top:1px solid var(--line)}
.grow .name{font-weight:700;font-size:14px}
.grow .name small{display:block;color:var(--muted);font-weight:500;font-size:12px}
.bar{position:absolute;top:6px;height:26px;border-radius:9px;color:#fff;font-size:12px;font-weight:700;display:flex;align-items:center;padding:0 10px;white-space:nowrap;overflow:hidden;box-shadow:0 4px 12px #2d13ea22}
.gate{position:absolute;top:9px;width:20px;height:20px;transform:translateX(${ar ? "50%" : "-50%"}) rotate(45deg);background:#fff;border:3px solid var(--orange);border-radius:4px}
.phases{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:14px}
.phase{border-top:6px solid}
.phase .top{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
.phase h3{margin:0;font-size:17px}
.badge{font-size:12px;font-weight:700;border-radius:999px;padding:2px 10px;background:#F0EEFF;color:var(--blue);white-space:nowrap}
.dates{color:var(--muted);font-size:13px;margin:2px 0 10px}
.phase ul{margin:6px 0 10px;padding-inline-start:18px}
.phase li{margin:3px 0}
.kv{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;font-size:13px;background:var(--bg);border-radius:12px;padding:10px 12px}
.kv b{color:var(--blue)}
.gates{list-style:none;margin:0;padding:0;position:relative}
.gates::before{content:"";position:absolute;inset-inline-start:15px;top:8px;bottom:8px;width:2px;background:var(--line)}
.gates li{position:relative;padding-inline-start:46px;margin-bottom:14px}
.gates li::before{content:"";position:absolute;inset-inline-start:6px;top:6px;width:16px;height:16px;transform:rotate(45deg);background:#fff;border:3px solid var(--orange);border-radius:4px}
.gates .when{font-size:13px;color:var(--muted)}
.gates .who{display:inline-block;margin-inline-start:8px;font-size:12px;font-weight:700;color:#fff;background:var(--orange);border-radius:999px;padding:1px 10px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.org{display:grid;gap:10px}
.org div{display:flex;gap:12px;align-items:flex-start;border:1px solid var(--line);border-radius:14px;padding:12px;background:#fff}
.org .dot{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;color:#fff;font-weight:800}
.org b{display:block}.org small{color:var(--muted)}
.approver{display:flex;align-items:center;gap:14px;background:linear-gradient(90deg,#FFF3E8,#fff);border:1px solid #FFD7B5;border-radius:16px;padding:14px 16px;margin-bottom:14px}
.approver .av{width:46px;height:46px;border-radius:50%;background:var(--orange);color:#fff;display:grid;place-items:center;font-weight:800;font-size:18px}
.approver small{color:var(--muted);display:block}
.projects{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}
.projects div{background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px}
.projects b{color:var(--blue)}.projects p{margin:4px 0 0;color:var(--muted);font-size:13px}
.projects i{font-style:normal;font-weight:800;color:var(--orange);margin-inline-end:6px}
.notes{margin:0;padding-inline-start:20px;color:var(--muted)}
footer{margin-top:30px;color:var(--muted);font-size:12px;text-align:center}
@media (max-width:820px){.flow{grid-template-columns:1fr 1fr}.two{grid-template-columns:1fr}.ghead,.grow{grid-template-columns:110px 1fr}h1{font-size:24px}.bar span{display:none}}
@media print{body{background:#fff}.wrap{padding:0}header{-webkit-print-color-adjust:exact;print-color-adjust:exact}.card,.phase{break-inside:avoid}}
</style>
</head>
<body><div class="wrap">
<header>
  <div class="kicker">${ar ? "أصول عُمانتل · خارطة الطريق" : "Omantel Assets · Roadmap"}</div>
  <h1>${L(R.title)}</h1>
  <p>${L(R.lead)}</p>
  <div class="facts">
    <div class="fact"><b>${s.start}</b><span>${fmt(R.start)}</span></div>
    <div class="fact"><b>${s.end}</b><span>${fmt(R.end)}</span></div>
    <div class="fact"><b>${s.dur}</b><span>${s.durV}</span></div>
    <div class="fact"><b>${s.appr}</b><span>${L(R.approver)}</span></div>
  </div>
</header>

<section><h2>${s.flow}</h2>
  <div class="flow">${flow.map((f, i) => `<div style="background:${f.c}"><i>${num(i + 1)}</i><b>${esc(f.t)}</b><small>${esc(f.d)}</small></div>`).join("")}</div>
</section>

<section><h2>${s.plan}</h2>
  <div class="card gantt">
    <div class="ghead"><span>${s.step}</span><div class="months">${months.map((m) => `<span style="inset-inline-start:${pct(m.mid)}%">${esc(m.label)}</span>`).join("")}</div></div>
    ${R.phases
      .map(
        (p) => `<div class="grow"><div class="name">${num(p.n)}. ${L(p.title)}<small>${fmt(p.start, { day: "numeric", month: "short" })} – ${fmt(p.end, { day: "numeric", month: "short" })}</small></div>
      <div class="track"><div class="grid-lines">${months.map((m) => `<i style="inset-inline-start:${pct(m.at)}%"></i>`).join("")}</div>
      <div class="bar" style="background:${p.color};inset-inline-start:${pct(p.start)}%;width:${(Number(pct(p.end)) - Number(pct(p.start))).toFixed(2)}%"><span>${num(weeks(p))} ${s.wk}</span></div></div></div>`,
      )
      .join("")}
    <div class="grow"><div class="name">${s.appr}<small>${L(R.approver)}</small></div>
      <div class="track"><div class="grid-lines">${months.map((m) => `<i style="inset-inline-start:${pct(m.at)}%"></i>`).join("")}</div>
      ${R.gates.map((g) => `<span class="gate" title="${L(g.title)} · ${fmt(g.date)}" style="inset-inline-start:${pct(g.date)}%"></span>`).join("")}</div></div>
  </div>
</section>

<section><h2>${s.phases}</h2>
  <div class="phases">${R.phases
    .map(
      (p) => `<article class="card phase" style="border-top-color:${p.color}">
    <div class="top"><h3>${num(p.n)}. ${L(p.title)}</h3><span class="badge">${num(weeks(p))} ${s.wk}</span></div>
    <div class="dates">${fmt(p.start)} – ${fmt(p.end)}</div>
    <div><b>${s.goal}:</b> ${L(p.goal)}</div>
    <ul>${p.tasks.map((t) => `<li>${L(t)}</li>`).join("")}</ul>
    <div class="kv"><b>${s.who}</b><span>${L(p.who)}</span><b>${s.out}</b><span>${L(p.output)}</span></div>
  </article>`,
    )
    .join("")}</div>
</section>

<section><h2>${s.gates}</h2>
  <div class="card">
    <div class="approver"><div class="av">${ar ? "س" : "S"}</div><div><small>${s.approver}</small><b>${L(R.approver)}</b><small>${s.gatesLead}</small></div></div>
    <ol class="gates">${R.gates.map((g) => `<li><b>${L(g.title)}</b> <span class="who">${L(R.approver)}</span><div class="when">${fmt(g.date)}</div><div>${L(g.what)}</div></li>`).join("")}</ol>
  </div>
</section>

<section class="two">
  <div><h2>${s.internal}</h2><div class="org">${R.internal.map((o, i) => `<div><span class="dot" style="background:${i === 0 ? "#E11D48" : "#2D13EA"}">${num(i + 1)}</span><span><b>${esc(ar ? o.ar : o.en)}</b><small>${esc(ar ? o.dAr : o.dEn)}</small></span></div>`).join("")}</div></div>
  <div><h2>${s.external}</h2><div class="org">${R.external.map((o, i) => `<div><span class="dot" style="background:#0E9F6E">${num(i + 1)}</span><span><b>${esc(ar ? o.ar : o.en)}</b><small>${esc(ar ? o.dAr : o.dEn)}</small></span></div>`).join("")}</div></div>
</section>

<section><h2>${s.projects}</h2>
  <div class="projects">${R.projects.map((p, i) => `<div><b><i>${num(i + 1)}</i>${esc(ar ? p.ar : p.en)}</b><p>${esc(ar ? p.dAr : p.dEn)}</p></div>`).join("")}</div>
</section>

<section><h2>${s.notes}</h2><ul class="notes">${R.notes.map((n) => `<li>${L(n)}</li>`).join("")}</ul></section>
<footer>${ar ? "أصول عُمانتل · وثيقة داخلية" : "Omantel Assets · Internal document"}</footer>
</div></body></html>
`;
}

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
