/**
 * End-to-end test. Needs a finished build (npm run build) and Playwright with Chromium.
 *   npm run test:e2e
 * Starts its own server on an empty temporary database; your own data is never touched.
 * Set DATABASE_URL (an EMPTY database) and S3_* to run the same checks against hosted storage.
 */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import writeXlsx from "write-excel-file/node";

const { chromium } = createRequire(import.meta.url)("playwright");
const dir = mkdtempSync(path.join(tmpdir(), "impact-e2e-"));
const port = process.env.E2E_PORT || "4399", B = `http://localhost:${port}`;
const packaged = process.env.E2E_SERVER; // server.js of a STANDALONE=1 build, as used by the Docker image
const hosted = !!process.env.DATABASE_URL;
const server = spawn(process.execPath, packaged ? [path.resolve(packaged)] : [path.resolve("node_modules/next/dist/bin/next"), "start", path.resolve("."), "-H", "127.0.0.1", "-p", port], { cwd: packaged ? path.dirname(path.resolve(packaged)) : path.resolve("."), env: { ...process.env, PORT: port, HOSTNAME: "127.0.0.1", NODE_ENV: "production", DATA_DIR: dir, IMPACT_LOCAL: "1", IMPACT_NO_STARTER: "1" }, stdio: ["ignore", "ignore", "inherit"] });
const file = (n, data) => { const p = path.join(dir, n); writeFileSync(p, data); return p; };
let failed = 0;
const step = async (name, run) => { try { await run(); console.log("ok  ", name); } catch (e) { failed++; console.log("FAIL", name, "\n    ", String(e.stack ?? e).split("\n").slice(0, 6).join("\n     ")); } };

const browser = await chromium.launch();
try {
  for (let i = 0; i < 60; i++) { if (await fetch(`${B}/api/health`).then((r) => r.ok, () => false)) break; await new Promise((r) => setTimeout(r, 250)); }
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: "reduce", acceptDownloads: true });
  ctx.setDefaultTimeout(6000);
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("dialog", (d) => d.accept());
  const save = async () => { await p.getByRole("button", { name: "Save", exact: true }).click(); await p.getByText("Saved", { exact: true }).waitFor(); };
  const add = async (type, year, button, title) => { await p.goto(`${B}/studio/${type}${year ? `?year=${year}` : ""}`); await p.getByRole("button", { name: button }).click(); await p.waitForURL(new RegExp(`/studio/${type}/[\\w-]{36}`)); await p.locator("main form input").first().fill(title); return p.url().split("/").pop(); };
  const up = async (slot, f) => { const box = p.locator(`[data-slot="${slot}"]`); const n = await box.locator("li").count(); await box.locator("input[type=file]").setInputFiles(f); await box.locator("li").nth(n).waitFor(); };
  const show = async () => { const c = p.getByRole("checkbox", { name: "Visible to managers" }); if (!(await c.isChecked())) await c.check(); };

  let kpi, project, area, photoId, pdfId, managerPassword;
  const photo = file("photo.jpg", await sharp({ create: { width: 1600, height: 1000, channels: 3, background: "#2F4BC9" } }).withExif({ IFD3: { GPSLatitude: "23/1 35/1 0/1" } }).jpeg().toBuffer());
  const pdf = file("evidence.pdf", "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>");
  const xlsx = file("figures.xlsx", await writeXlsx([["Month", "Result"], ["January", 42]]).toBuffer());

  await step("signed-out visitors reach nothing", async () => {
    assert.match((await fetch(`${B}/y/2030`)).url, /login|setup/);
    for (const u of ["/api/files/x", "/api/export?type=data", "/api/summary/2030", "/api/brand/portrait"]) assert.equal((await fetch(B + u)).status, 401, u);
    assert.equal((await fetch(`${B}/api/import?mode=replace`, { method: "PUT", body: "{}" })).status, 401);
    const forged = await fetch(`${B}/studio`, { headers: { cookie: "mij_session=forged" } });
    assert.match(forged.url, /login|setup/);
  });
  await step("first administrator is created once", async () => {
    await p.goto(B); await p.waitForURL(/setup/);
    await p.fill("[name=name]", "Test Admin"); await p.fill("[name=email]", "admin@example.com"); await p.fill("[name=password]", "a-long-test-password"); await p.click("text=Create account"); await p.waitForURL(`${B}/`);
    assert.match((await fetch(`${B}/setup`)).url, /login/);
  });
  await step("add years", async () => {
    for (const y of ["2030", "2031"]) { await p.goto(`${B}/studio/years`); await p.fill("[name=year]", y); await p.click("text=Add year"); await p.waitForURL(new RegExp(`year=${y}`)); await p.getByRole("checkbox", { name: `Managers can see ${y}` }).check(); if (y === "2030") await p.getByRole("checkbox", { name: "Beyond My KPIs" }).check(); await save(); }
    await p.goto(`${B}/y/2031`); await p.getByText("Awaiting approval of 2031 performance objectives.").waitFor();
  });
  await step("KPI: edit, indicators, weights never exceed 100%", async () => {
    kpi = await add("kpi", 2030, "Add KPI", "Audit closure"); await show();
    await p.fill("#f-weight", "60"); await p.fill("#f-achievement", "120"); await p.fill("#f-objective", "Close every audit on time");
    await p.getByRole("button", { name: "Add row" }).first().click();
    await p.getByLabel("Indicator, row 1").fill("Audits closed"); await p.getByLabel("Target, row 1").fill("10"); await p.getByLabel("Actual, row 1").fill("12"); await p.getByLabel("Verified, row 1").check(); await save();
    await add("kpi", 2030, "Add KPI", "Reporting"); await show(); await p.fill("#f-weight", "50"); await p.fill("#f-achievement", "100"); await p.getByRole("button", { name: "Save", exact: true }).click();
    await p.getByText("at most 40%").waitFor(); await p.fill("#f-weight", "40"); await save();
    await p.goto(`${B}/studio/kpi?year=2030`); await p.getByText("Total weight: 100%").waitFor();
    await p.goto(`${B}/y/2030`); await p.getByText("112%", { exact: true }).first().waitFor({ state: "attached" });
    await p.goto(`${B}/y/2030/kpi/${kpi}`); await p.getByText("Verified figures only.").waitFor();
  });
  await step("project linked to a contribution area, uploads of each kind", async () => {
    area = await add("area", 2030, "Add contribution area", "Digital work"); await show(); await p.selectOption("#f-kind", "Digital platforms"); await save();
    project = await add("project", 2030, "Add project", "Request Platform"); await show(); await p.selectOption("#f-format", "Digital platform"); await p.selectOption("#f-status", "Live"); await p.fill("#f-url", "https://example.com/app");
    await p.getByRole("checkbox", { name: /Digital work/ }).check(); await save();
    await up("screenshot", photo); await up("evidence", pdf); await up("evidence", xlsx);
    const ids = await p.locator('[data-slot="screenshot"] img').getAttribute("src"); photoId = ids.split("/").pop();
    await p.goto(`${B}/y/2030/area/${area}`); await p.getByRole("link", { name: "Launch Platform" }).waitFor(); assert.equal(await p.getByRole("link", { name: "Launch Platform" }).getAttribute("href"), "https://example.com/app");
    await p.getByRole("button", { name: "View Screenshots" }).click(); await p.locator("dialog[open] img").waitFor(); await p.keyboard.press("Escape"); await p.locator("dialog[open]").waitFor({ state: "detached" });
    await p.goto(`${B}/projects/${project}`); await p.getByRole("button", { name: /figures.xlsx/ }).click(); await p.locator("dialog[open]").getByText("January").waitFor(); await p.keyboard.press("Escape");
  });
  await step("disguised and unsupported files are refused", async () => {
    await p.goto(`${B}/studio/project/${project}`);
    await p.locator('[data-slot="screenshot"] input[type=file]').setInputFiles(file("fake.png", "<script>alert(1)</script>")); await p.getByText("This file type isn't supported").waitFor();
    await p.locator('[data-slot="video"] input[type=file]').setInputFiles(photo); await p.getByText("This place accepts videos only.").waitFor();
  });
  await step("web copies carry no location data; ranges work", async () => {
    const r = await ctx.request.get(`${B}/api/files/${photoId}`); assert.equal(r.headers()["content-type"], "image/webp"); assert.equal((await sharp(await r.body()).metadata()).exif, undefined);
    const part = await ctx.request.get(`${B}/api/files/${photoId}`, { headers: { range: "bytes=0-99" } }); assert.equal(part.status(), 206); assert.equal((await part.body()).length, 100);
    assert.match(r.headers()["cache-control"], /private/);
  });
  await step("manager: read-only, sees approved evidence only", async () => {
    await p.goto(`${B}/studio/project/${project}`); await p.getByLabel("Who can see photo.jpg").selectOption("manager");
    await p.waitForTimeout(500); pdfId = (await (await ctx.request.get(`${B}/api/export?type=data`)).json()).files.find((f) => f.name === "evidence.pdf").id;
    await add("project", 2030, "Add project", "Secret project"); await save(); const secret = p.url().split("/").pop();
    await p.goto(`${B}/studio/people`); await p.fill("[name=name]", "Test Manager"); await p.fill("[name=email]", "manager@example.com"); await p.click("text=Create access");
    managerPassword = /password: (\S+)/.exec(await p.getByText("Temporary password").innerText())[1];
    const m = await browser.newContext(), mp = await m.newPage(); await mp.goto(`${B}/login`); await mp.fill("[name=email]", "manager@example.com"); await mp.fill("[name=password]", managerPassword); await mp.click("button:has-text('Sign in')"); await mp.waitForURL(`${B}/`);
    assert.equal(await mp.getByText("My Workspace").count(), 0);
    await mp.goto(`${B}/studio`); assert.equal(new URL(mp.url()).pathname, "/");
    assert.equal((await m.request.get(`${B}/api/files/${photoId}`)).status(), 200); assert.equal((await m.request.get(`${B}/api/files/${pdfId}`)).status(), 404);
    assert.equal((await m.request.get(`${B}/api/files/${photoId}?download=1`)).headers()["content-type"], "image/webp");
    for (const t of ["data", "full", "excel"]) assert.equal((await m.request.get(`${B}/api/export?type=${t}`)).status(), 403);
    assert.equal((await m.request.put(`${B}/api/import?mode=replace`, { data: "{}" })).status(), 403);
    const hidden = await (await m.request.get(`${B}/projects/${secret}`)).text(); assert.ok(!hidden.includes("Secret project")); await mp.goto(`${B}/projects/${secret}`); await mp.getByRole("heading", { name: "This page isn't available" }).waitFor();
    await mp.goto(`${B}/projects`); assert.equal(await mp.getByText("Secret project").count(), 0); assert.ok(!(await mp.content()).includes("evidence.pdf"));
    await mp.goto(`${B}/projects/${project}`); assert.ok(!(await mp.content()).includes("evidence.pdf")); assert.equal(await mp.getByText("Still to add").count(), 0);
    await p.goto(`${B}/studio/people`); await p.getByRole("button", { name: "Block" }).click(); await p.getByText("Access blocked").waitFor(); await mp.goto(`${B}/projects`); assert.match(mp.url(), /login/); await m.close();
  });
  await step("password guessing is limited", async () => {
    const c = await browser.newContext(), q = await c.newPage(); await q.goto(`${B}/login`);
    for (let i = 0; i < 7; i++) { await q.fill("[name=email]", "victim@example.com"); await q.fill("[name=password]", "wrong"); const r = q.waitForResponse((x) => x.request().method() === "POST"); await q.click("button:has-text('Sign in')"); await r; }
    await q.getByText("Too many attempts").waitFor(); await c.close();
  });
  await step("journal builds monthly and quarterly summaries", async () => {
    for (const [m, t] of [["January", "Launched pilot"], ["March", "Closed all audits"]]) { await add("journal", 2031, "Add journal entry", `${m} highlights`); await show(); await p.selectOption("#f-month", m); await p.fill("#f-accomplishments", t); await save(); }
    await p.goto(`${B}/y/2031/report/q1`); await p.getByText("Launched pilot").waitFor(); await p.getByText("Closed all audits").waitFor(); await p.getByText("No entries for February").waitFor();
    await p.goto(`${B}/y/2031/report/march`); assert.equal(await p.getByText("Launched pilot").count(), 0);
  });
  await step("roadmap, objectives and development plan", async () => {
    await add("initiative", 2031, "Add initiative", "Heritage screen"); await show(); await p.selectOption("#f-quarter", "Q2"); await p.selectOption("#f-status", "Planned"); await p.fill("#f-progress", "10"); await save();
    await add("objective", 2031, "Add personal objective", "Learn forecasting"); await show(); await p.fill("#f-progress", "35"); await save();
    await add("development", 2031, "Add development goal", "Power BI certificate"); await show(); await up("certificate", photo); await save();
    await p.goto(`${B}/y/2031`); for (const t of ["Heritage screen", "Learn forecasting", "Power BI certificate"]) await p.getByText(t).first().waitFor();
  });
  await step("library filters", async () => {
    await p.goto(`${B}/projects`); await p.getByLabel("Status").selectOption("Live"); await p.getByText("1 project", { exact: true }).waitFor(); await p.getByLabel("Find").fill("zzz"); await p.getByText("No projects match").waitFor(); await p.getByText("Clear filters").click(); await p.getByText("2 projects").waitFor();
  });
  await step("reorder, hide, trash and restore", async () => {
    await p.goto(`${B}/studio/kpi?year=2030`); await p.getByRole("button", { name: "Move Reporting up" }).click(); await p.waitForFunction(() => document.querySelector("main ul li b")?.textContent === "Reporting");
    await p.goto(`${B}/studio/kpi/${kpi}`); await p.getByRole("button", { name: "Move to trash" }).click(); await p.waitForURL(/studio\/kpi\?/); await p.getByText("Total weight: 40%").waitFor();
    await p.goto(`${B}/studio/data`); await p.getByRole("button", { name: "Restore" }).click(); await p.getByText("The trash is empty.").waitFor(); await p.goto(`${B}/studio/kpi/${kpi}`); await show(); await save();
  });
  await step("edit text everywhere", async () => {
    await p.goto(`${B}/studio/text`); await p.fill("[name=name]", "عائشة Example"); await p.getByRole("button", { name: "Save", exact: true }).first().click(); await p.getByText("Saved", { exact: true }).waitFor(); await p.goto(B); await p.getByRole("heading", { level: 1, name: /عائشة/ }).waitFor();
  });
  await step("presentation: keys, evidence, chapters, private files excluded", async () => {
    await p.goto(`${B}/y/2030/present`); const at = () => p.locator('[aria-label="Presentation progress"]').getAttribute("aria-valuenow"); const total = await p.locator('[aria-label="Presentation progress"]').getAttribute("aria-valuemax");
    await p.waitForTimeout(400); assert.equal(await at(), "1"); await p.keyboard.press("ArrowRight"); await p.keyboard.press("PageDown"); assert.equal(await at(), "3"); await p.keyboard.press("ArrowLeft"); assert.equal(await at(), "2"); await p.keyboard.press("End"); assert.equal(await at(), total); await p.keyboard.press("Home"); assert.equal(await at(), "1");
    await p.keyboard.press("c"); await p.getByRole("complementary", { name: "Chapters" }).getByRole("button", { name: "Digital work" }).click(); await p.getByRole("link", { name: "Launch Platform" }).waitFor();
    await p.keyboard.press("e"); const panel = p.getByRole("complementary", { name: "Evidence" }); await panel.getByRole("button", { name: /Open photo.jpg/ }).waitFor(); assert.equal(await panel.getByText("evidence.pdf").count(), 0);
    await p.keyboard.press("Escape"); await panel.waitFor({ state: "detached" }); await p.keyboard.press("f"); await p.waitForFunction(() => !!document.fullscreenElement); await p.keyboard.press("f");
  });
  await step("exports: one-page PDF, Excel, backup and full restore", async () => {
    const r = await ctx.request.get(`${B}/api/summary/2030`); const body = await r.body(); assert.equal(body.subarray(0, 5).toString(), "%PDF-"); assert.equal((body.toString("latin1").match(/\/Type \/Page\b/g) ?? []).length, 1); if (process.env.E2E_KEEP) writeFileSync(process.env.E2E_KEEP, body);
    assert.equal((await (await ctx.request.get(`${B}/api/export?type=excel`)).body()).subarray(0, 2).toString(), "PK");
    const zip = file("b.zip", await (await ctx.request.get(`${B}/api/export?type=full`)).body());
    await p.goto(`${B}/studio/project/${project}`); await p.getByRole("button", { name: "Delete photo.jpg" }).click(); await p.locator('[data-slot="screenshot"] li').waitFor({ state: "detached" }); assert.equal((await ctx.request.get(`${B}/api/files/${photoId}`)).status(), 404);
    await p.goto(`${B}/studio/data`); await p.setInputFiles("input[type=file]", zip); await p.getByLabel("Replace everything").check(); await p.getByRole("button", { name: "Import" }).click(); await p.getByText(/Imported \d+ items and 4 files/).waitFor();
    assert.equal((await ctx.request.get(`${B}/api/files/${photoId}`)).status(), 200); assert.ok(readFileSync(zip).length > 1000);
    await p.setInputFiles("input[type=file]", file("bad.json", "{}")); await p.getByRole("button", { name: "Import" }).click(); await p.getByText("This backup can't be used").waitFor();
  });
  await step("requests from other websites are refused", async () => { assert.equal((await ctx.request.put(`${B}/api/import?mode=replace`, { data: "{}", headers: { "sec-fetch-site": "cross-site" } })).status(), 403); });
  await step("no page scrolls sideways on a phone; no script errors", async () => {
    await p.setViewportSize({ width: 375, height: 740 });
    for (const u of ["/", "/y/2030", "/y/2031", `/y/2030/kpi/${kpi}`, `/y/2030/area/${area}`, `/projects/${project}`, "/projects", "/y/2030/summary", "/studio", "/studio/kpi?year=2030", `/studio/kpi/${kpi}`, "/studio/years", "/studio/text", "/studio/people", "/studio/data", "/studio/brand", "/account"]) { await p.goto(B + u); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert.ok(o <= 0, `${u} is ${o}px too wide`); }
    assert.deepEqual(errors, []);
  });
} finally {
  await browser.close();
  server.kill();
  rmSync(dir, { recursive: true, force: true });
}
console.log(failed ? `\n${failed} failed` : `\nAll passed (${hosted ? "PostgreSQL" : "embedded database"}, ${process.env.S3_BUCKET ? "bucket" : "disk"} storage)`);
process.exit(failed ? 1 : 0);
