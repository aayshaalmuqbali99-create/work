"use server";

import { hash, verify } from "@node-rs/argon2";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { clientInfo } from "@/lib/request";
import { rateLimit, resetRateLimit } from "@/lib/rate-limit";
import { createSession, destroySession, getCurrentUser } from "@/lib/auth/session";
import { requireUser } from "@/lib/auth/guard";
import { fieldErrors, loginSchema, passwordSchema, type FormState } from "./schemas";

// When the e-mail is unknown we still run one Argon2 verification so response time does not reveal it.
let dummyHash: Promise<string> | null = null;
const getDummyHash = () => (dummyHash ??= hash("labsouq-dummy-password-never-used"));

/**
 * Password-only sign-in: the password identifies the account (each user has their own password).
 * Every active account is checked with Argon2 (there are only a few), so timing does not reveal which one matched.
 */
export async function loginAction(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({ password: form.get("password") });
  if (!parsed.success) return { ok: false, message: "loginFailed" };
  const { password } = parsed.data;
  const { ip } = await clientInfo();

  // No e-mail to rate-limit on, so limit per IP and globally to stop password guessing.
  const byIp = await rateLimit(`login:ip:${ip}`, 10, 15 * 60_000);
  const global = await rateLimit("login:global", 60, 15 * 60_000);
  if (!byIp.ok || !global.ok) {
    return { ok: false, message: "tooMany", fieldErrors: { seconds: String(Math.max(byIp.retryAfterSec, global.retryAfterSec)) } };
  }

  const users = await db.user.findMany({ where: { active: true }, orderBy: { createdAt: "asc" } });
  const checks = await Promise.all(users.map((u) => verify(u.passwordHash, password).catch(() => false)));
  if (users.length === 0) await verify(await getDummyHash(), password).catch(() => false);
  const user = users.find((_, i) => checks[i]);
  if (!user) {
    await audit({ userId: null, action: "auth.login_failed", entity: "user", entityId: null, after: { ip } });
    return { ok: false, message: "loginFailed" };
  }
  await resetRateLimit(`login:ip:${ip}`);
  await createSession(user.id);
  await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await audit({ userId: user.id, action: "auth.login", entity: "user", entityId: user.id });
  redirect({ href: "/admin", locale: await getLocale() });
  return { ok: true };
}

export async function logoutAction() {
  const user = await getCurrentUser();
  await destroySession();
  if (user) await audit({ userId: user.id, action: "auth.logout", entity: "user", entityId: user.id });
  redirect({ href: "/admin/login", locale: await getLocale() });
}

export async function changePasswordAction(_prev: FormState, form: FormData): Promise<FormState> {
  const me = await requireUser();
  const parsed = passwordSchema.safeParse({ current: form.get("current"), next: form.get("next"), confirm: form.get("confirm") });
  if (!parsed.success) return { ok: false, fieldErrors: fieldErrors(parsed.error) };
  const limited = await rateLimit(`pw:${me.id}`, 5, 15 * 60_000);
  if (!limited.ok) return { ok: false, message: "tooMany", fieldErrors: { seconds: String(limited.retryAfterSec) } };
  const user = await db.user.findUniqueOrThrow({ where: { id: me.id } });
  if (!(await verify(user.passwordHash, parsed.data.current).catch(() => false))) {
    return { ok: false, fieldErrors: { current: "passwordWrong" } };
  }
  await db.user.update({ where: { id: me.id }, data: { passwordHash: await hash(parsed.data.next) } });
  // sign out every other session, keep this one by recreating it
  await db.session.deleteMany({ where: { userId: me.id } });
  await createSession(me.id);
  await audit({ userId: me.id, action: "auth.password_changed", entity: "user", entityId: me.id });
  return { ok: true, message: "passwordChanged", at: Date.now() };
}

/** Change the display name of the signed-in user (shown in the site header greeting). */
export async function updateMyNameAction(name: string): Promise<FormState> {
  const me = await requireUser();
  const clean = String(name ?? "").trim();
  if (clean.length < 2 || clean.length > 120) return { ok: false, message: "required" };
  await db.user.update({ where: { id: me.id }, data: { name: clean } });
  await audit({ userId: me.id, action: "user.rename", entity: "user", entityId: me.id, after: { name: clean } });
  return { ok: true, message: "saved", at: Date.now() };
}
