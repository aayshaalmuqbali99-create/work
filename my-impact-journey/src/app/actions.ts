"use server";
import { randomBytes, randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { assertAdmin, changePassword, createFirstAdmin, currentUser, endSession, hashPassword, needsSetup, setupCodeOk, signIn } from "@/lib/auth";
import { PREVIEW_COOKIE } from "@/lib/constants";
import { q, tx, LOCAL } from "@/lib/db";
import { cleanData, cleanTitle, yearNumber, yearSchema } from "@/lib/clean";
import { byCode } from "@/lib/backup-core";
import { COPY_MAX, DEFAULT_COPY } from "@/lib/copy";
import { DEFAULT_LISTS, RECORD_TYPES, TYPES, num, type Data, type FileAccess, type Lists, type RecordType, type YearData } from "@/lib/types";
import { remove } from "@/lib/storage";

export type Result = { error?: string; ok?: string };
const refresh = () => revalidatePath("/", "layout");
const email = z.string().trim().toLowerCase().email().max(200);
const password = z.string().min(12).max(200);
const PASSWORD_RULE = "Use a password of at least 12 characters.";

/* ---------- account ---------- */
export async function loginAction(_: Result, form: FormData): Promise<Result> {
  const e = email.safeParse(form.get("email"));
  if (!e.success) return { error: "Enter your email address." };
  const error = await signIn(e.data, String(form.get("password") ?? "").slice(0, 200));
  if (error) return { error };
  const next = String(form.get("next") ?? "");
  redirect(/^\/(?![/\\])[\w\-/]*$/.test(next) ? next : "/");
}
export async function setupAction(_: Result, form: FormData): Promise<Result> {
  if (!(await needsSetup())) redirect("/login");
  if (!setupCodeOk(String(form.get("code") ?? ""))) return { error: "The setup code doesn't match SETUP_CODE in the platform's settings." };
  const name = String(form.get("name") ?? "").trim().slice(0, 100);
  const e = email.safeParse(form.get("email"));
  const p = password.safeParse(form.get("password"));
  if (!name || !e.success) return { error: "Enter your name and email address." };
  if (!p.success) return { error: PASSWORD_RULE };
  if (!(await createFirstAdmin(name, e.data, p.data))) redirect("/login");
  redirect("/");
}
export async function logoutAction() {
  await endSession();
  redirect("/login");
}
export async function passwordAction(_: Result, form: FormData): Promise<Result> {
  const user = await currentUser();
  if (!user) redirect("/login");
  const p = password.safeParse(form.get("next"));
  if (!p.success) return { error: PASSWORD_RULE };
  if (!(await changePassword(user, String(form.get("current") ?? ""), p.data))) return { error: "Your current password doesn't match." };
  return { ok: "Password changed. Other devices have been signed out." };
}
export async function previewAction(on: boolean) {
  await assertAdmin();
  const jar = await cookies();
  if (on) jar.set(PREVIEW_COOKIE, "manager", { httpOnly: true, sameSite: "lax", path: "/" });
  else jar.delete(PREVIEW_COOKIE);
  redirect("/");
}

/* ---------- records ---------- */
const isType = (t: string): t is RecordType => (RECORD_TYPES as readonly string[]).includes(t);

export async function createRecord(type: string, year: number | null, preset: Data = {}, linkTo?: string) {
  await assertAdmin();
  if (!isType(type)) throw new Error("Unknown type");
  const def = TYPES[type];
  const y = def.yearly ? yearNumber.parse(year) : null;
  const id = randomUUID();
  await tx(async (t) => {
    await t(
      `INSERT INTO records (id, type, year, title, data, position) VALUES ($1,$2,$3,$4,$5::jsonb,(SELECT coalesce(max(position), 0) + 1 FROM records WHERE type = $2))`,
      [id, type, y, `New ${def.one.toLowerCase()}`, JSON.stringify(cleanData(type, preset))],
    );
    if (linkTo && (await t("SELECT 1 FROM records WHERE id = $1", [linkTo])).length) await t("INSERT INTO links VALUES ($1,$2)", [id, linkTo].sort(byCode));
  });
  refresh();
  redirect(`/studio/${type}/${id}`);
}

export async function saveRecord(input: { id: string; title: string; year: number | null; visible: boolean; data: Data; links: string[] }): Promise<Result> {
  await assertAdmin();
  const [r] = await q<{ type: RecordType }>("SELECT type FROM records WHERE id = $1 AND deleted_at IS NULL", [input.id]);
  if (!r) return { error: "This page no longer exists. It may have been moved to the trash." };
  const def = TYPES[r.type];
  const title = cleanTitle(input.title);
  if (!title) return { error: `Enter a ${def.titleLabel.toLowerCase()}.` };
  const year = def.yearly ? yearNumber.parse(input.year) : null;
  const data = cleanData(r.type, input.data);
  return tx(async (t): Promise<Result> => {
    if (r.type === "kpi") {
      const others = await t<{ data: Data }>("SELECT data FROM records WHERE type = 'kpi' AND year = $1 AND id <> $2 AND deleted_at IS NULL", [year, input.id]);
      const used = others.reduce((n, o) => n + (num(o.data, "weight") ?? 0), 0);
      if (used + (num(data, "weight") ?? 0) > 100.001) return { error: `Weights can't exceed 100%. The other ${year} KPIs already use ${used}%, so this one can be at most ${Math.round((100 - used) * 100) / 100}%.` };
    }
    await t("UPDATE records SET title = $2, year = $3, visible = $4, data = $5::jsonb, updated_at = now() WHERE id = $1", [input.id, title, year, !!input.visible, JSON.stringify(data)]);
    const types = def.linkTo.map((l) => l.type);
    await t("DELETE FROM links WHERE (a = $1 AND b IN (SELECT id FROM records WHERE type = ANY($2::text[]))) OR (b = $1 AND a IN (SELECT id FROM records WHERE type = ANY($2::text[])))", [input.id, types]);
    const wanted = await t<{ id: string }>("SELECT id FROM records WHERE id = ANY($1::text[]) AND type = ANY($2::text[]) AND id <> $3", [input.links.map(String).slice(0, 200), types, input.id]);
    for (const w of wanted) await t("INSERT INTO links VALUES ($1,$2) ON CONFLICT DO NOTHING", [input.id, w.id].sort(byCode));
    refresh();
    return { ok: "Saved" };
  });
}
export async function setVisible(id: string, visible: boolean) {
  await assertAdmin();
  await q("UPDATE records SET visible = $2, updated_at = now() WHERE id = $1", [id, visible]);
  refresh();
}
export async function moveRecord(id: string, step: -1 | 1) {
  await assertAdmin();
  await tx(async (t) => {
    const [r] = await t<{ type: string; year: number | null }>("SELECT type, year FROM records WHERE id = $1", [id]);
    if (!r) return;
    const ids = (await t<{ id: string }>("SELECT id FROM records WHERE type = $1 AND year IS NOT DISTINCT FROM $2::int AND deleted_at IS NULL ORDER BY position, updated_at", [r.type, r.year])).map((x) => x.id);
    const i = ids.indexOf(id);
    const j = i + step;
    if (i < 0 || j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    for (let n = 0; n < ids.length; n++) await t("UPDATE records SET position = $2 WHERE id = $1", [ids[n], n + 1]);
  });
  refresh();
}
export async function trashRecord(id: string) {
  await assertAdmin();
  const [r] = await q<{ type: string; year: number | null }>("UPDATE records SET deleted_at = now() WHERE id = $1 RETURNING type, year", [id]);
  refresh();
  redirect(r ? `/studio/${r.type}${r.year ? `?year=${r.year}` : ""}` : "/studio");
}
export async function restoreRecord(id: string): Promise<Result> {
  await assertAdmin();
  return tx(async (t): Promise<Result> => {
    const [r] = await t<{ type: string; year: number; data: Data }>("SELECT type, year, data FROM records WHERE id = $1", [id]);
    if (r?.type === "kpi") {
      const others = await t<{ data: Data }>("SELECT data FROM records WHERE type = 'kpi' AND year = $1 AND deleted_at IS NULL", [r.year]);
      if (others.reduce((n, o) => n + (num(o.data, "weight") ?? 0), num(r.data, "weight") ?? 0) > 100.001) return { error: `Restoring this KPI would take the ${r.year} weights above 100%. Lower another weight first.` };
    }
    await t("UPDATE records SET deleted_at = NULL, visible = false WHERE id = $1", [id]);
    refresh();
    return { ok: "Restored. It stays hidden from managers until you show it." };
  });
}
export async function purgeRecord(id: string) {
  await assertAdmin();
  const files = await q<{ key: string; view_key: string | null }>("SELECT f.key, f.view_key FROM files f JOIN records r ON r.id = f.record_id WHERE r.id = $1 AND r.deleted_at IS NOT NULL", [id]);
  await q("DELETE FROM records WHERE id = $1 AND deleted_at IS NOT NULL", [id]);
  await remove(...files.flatMap((f) => [f.key, f.view_key]));
  refresh();
}

/* ---------- files ---------- */
export async function updateFile(id: string, input: { caption?: string; access?: FileAccess }): Promise<Result> {
  await assertAdmin();
  if (input.access !== undefined) {
    if (!["private", "manager", "local"].includes(input.access)) return { error: "Unknown option" };
    if (input.access === "local" && !LOCAL) return { error: "“This computer only” is available when the platform runs on your own computer." };
    await q("UPDATE files SET access = $2 WHERE id = $1", [id, input.access]);
  }
  if (input.caption !== undefined) await q("UPDATE files SET caption = $2 WHERE id = $1", [id, String(input.caption).trim().slice(0, 500)]);
  refresh();
  return {};
}
export async function approveAllFiles(recordId: string) {
  await assertAdmin();
  await q("UPDATE files SET access = 'manager' WHERE record_id = $1 AND access = 'private'", [recordId]);
  refresh();
}
export async function moveFile(id: string, step: -1 | 1) {
  await assertAdmin();
  await tx(async (t) => {
    const [f] = await t<{ record_id: string; slot: string }>("SELECT record_id, slot FROM files WHERE id = $1", [id]);
    if (!f) return;
    const ids = (await t<{ id: string }>("SELECT id FROM files WHERE record_id = $1 AND slot = $2 ORDER BY position, created_at", [f.record_id, f.slot])).map((x) => x.id);
    const i = ids.indexOf(id);
    const j = i + step;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    for (let n = 0; n < ids.length; n++) await t("UPDATE files SET position = $2 WHERE id = $1", [ids[n], n + 1]);
  });
  refresh();
}
export async function deleteFile(id: string) {
  await assertAdmin();
  const [f] = await q<{ key: string; view_key: string | null }>("DELETE FROM files WHERE id = $1 RETURNING key, view_key", [id]);
  if (f) await remove(f.key, f.view_key);
  refresh();
}

/* ---------- years, text, lists ---------- */
export async function addYear(_: Result, form: FormData): Promise<Result> {
  await assertAdmin();
  const y = yearNumber.safeParse(form.get("year"));
  if (!y.success) return { error: "Enter a year between 2000 and 2100." };
  const data = yearSchema.parse({
    title: "Goals & Future Roadmap",
    kpiEmpty: `Awaiting approval of ${y.data} performance objectives.`,
    sections: ["kpis", "objectives", "roadmap", "development", "journal", "summary", "areas", "behind"].map((key, i) => ({ key, on: i < 6 })),
  });
  const made = await q("INSERT INTO years (year, visible, data) VALUES ($1, false, $2::jsonb) ON CONFLICT DO NOTHING RETURNING year", [y.data, JSON.stringify(data)]);
  if (!made.length) return { error: `${y.data} already exists.` };
  refresh();
  redirect(`/studio/years?year=${y.data}`);
}
export async function saveYear(year: number, visible: boolean, data: YearData): Promise<Result> {
  await assertAdmin();
  const d = yearSchema.safeParse(data);
  if (!d.success) return { error: "Some text is too long or a number is not valid. Check the fields and save again." };
  await q("UPDATE years SET visible = $2, data = $3::jsonb WHERE year = $1", [year, !!visible, JSON.stringify(d.data)]);
  refresh();
  return { ok: "Saved" };
}
export async function deleteYear(year: number): Promise<Result> {
  await assertAdmin();
  const [{ n }] = await q<{ n: number }>("SELECT count(*)::int AS n FROM records WHERE year = $1", [year]);
  if (n) return { error: `${year} still has ${n} item${n === 1 ? "" : "s"}, including any in the trash. Remove them permanently first, or hide the year instead.` };
  await q("DELETE FROM years WHERE year = $1", [year]);
  refresh();
  redirect("/studio/years");
}
const setSetting = (key: string, value: unknown) => q("INSERT INTO settings VALUES ($1, $2::jsonb) ON CONFLICT (key) DO UPDATE SET value = excluded.value", [key, JSON.stringify(value)]);
export async function saveCopy(input: Record<string, string>): Promise<Result> {
  await assertAdmin();
  const out: Record<string, string> = {};
  for (const [k, def] of Object.entries(DEFAULT_COPY)) {
    const v = String(input[k] ?? "").trim().slice(0, COPY_MAX);
    if (v && v !== def) out[k] = v;
  }
  await setSetting("copy", out);
  refresh();
  return { ok: "Saved" };
}
export async function saveLists(input: Lists): Promise<Result> {
  await assertAdmin();
  const out = Object.fromEntries((Object.keys(DEFAULT_LISTS) as (keyof Lists)[]).map((k) => [k, [...new Set((input[k] ?? []).map((x) => String(x).trim().slice(0, 120)).filter(Boolean))].slice(0, 100)]));
  await setSetting("lists", out);
  refresh();
  return { ok: "Saved" };
}

/* ---------- people ---------- */
const newPassword = () => randomBytes(12).toString("base64url");
export async function addManager(_: Result, form: FormData): Promise<Result> {
  await assertAdmin();
  const e = email.safeParse(form.get("email"));
  const name = String(form.get("name") ?? "").trim().slice(0, 100);
  if (!name || !e.success) return { error: "Enter a name and a valid email address." };
  const role = form.get("role") === "admin" ? "admin" : "manager";
  const pass = newPassword();
  const made = await q("INSERT INTO users (id, email, name, role, password_hash) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING RETURNING id", [randomUUID(), e.data, name, role, await hashPassword(pass)]);
  if (!made.length) return { error: "Someone with this email already has access." };
  refresh();
  return { ok: `Access created for ${e.data}. Temporary password: ${pass}  (shown once; share it privately)` };
}
export async function resetPassword(id: string): Promise<Result> {
  const me = await assertAdmin();
  if (id === me.id) return { error: "Change your own password on the Account page." };
  const pass = newPassword();
  await q("UPDATE users SET password_hash = $2 WHERE id = $1", [id, await hashPassword(pass)]);
  await q("DELETE FROM sessions WHERE user_id = $1", [id]);
  return { ok: `New temporary password: ${pass}  (shown once; share it privately)` };
}
export async function setUserActive(id: string, active: boolean): Promise<Result> {
  const me = await assertAdmin();
  if (id === me.id) return { error: "You can't block your own account." };
  await q("UPDATE users SET active = $2 WHERE id = $1", [id, active]);
  if (!active) await q("DELETE FROM sessions WHERE user_id = $1", [id]);
  refresh();
  return { ok: active ? "Access restored" : "Access blocked and signed out" };
}
export async function deleteUser(id: string): Promise<Result> {
  const me = await assertAdmin();
  if (id === me.id) return { error: "You can't remove your own account." };
  await q("DELETE FROM users WHERE id = $1", [id]);
  refresh();
  return { ok: "Access removed" };
}
