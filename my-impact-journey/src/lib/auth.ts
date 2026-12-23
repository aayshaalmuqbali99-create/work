import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { hash, verify } from "@node-rs/argon2";
import { LOCAL, q } from "./db";
import { PREVIEW_COOKIE, SESSION_COOKIE } from "./constants";

export type User = { id: string; email: string; name: string; role: "admin" | "manager" };
const DAYS = 7;
const digest = (t: string) => createHash("sha256").update(t).digest("hex");

export const hashPassword = (p: string) => hash(p);

async function startSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + DAYS * 864e5);
  await q("DELETE FROM sessions WHERE expires_at < now()");
  await q("INSERT INTO sessions (id, user_id, expires_at) VALUES ($1, $2, $3)", [digest(token), userId, expires.toISOString()]);
  await q("UPDATE users SET last_login = now() WHERE id = $1", [userId]);
  (await cookies()).set(SESSION_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production" && !LOCAL, sameSite: "lax", path: "/", expires });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await q("DELETE FROM sessions WHERE id = $1", [digest(token)]);
  jar.delete(SESSION_COOKIE);
  jar.delete(PREVIEW_COOKIE);
}

export const currentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const [u] = await q<User>("SELECT u.id, u.email, u.name, u.role FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = $1 AND s.expires_at > now() AND u.active", [digest(token)]);
  return u ?? null;
});

/** For pages. */
export async function requireUser(): Promise<User> {
  return (await currentUser()) ?? redirect("/login");
}
export async function requireAdminPage(): Promise<User> {
  const u = await requireUser();
  return u.role === "admin" ? u : redirect("/");
}
/** For server actions and route handlers. */
export async function assertAdmin(): Promise<User> {
  const u = await currentUser();
  if (u?.role !== "admin") throw new Error("FORBIDDEN");
  return u;
}

let dummy: Promise<string> | undefined;
/** Returns an error message, or null when signed in. */
export async function signIn(email: string, password: string): Promise<string | null> {
  const ip = ((await headers()).get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const keys: [string, number][] = [[`e:${email}`, 6], [`i:${ip}`, 30]];
  await q("DELETE FROM attempts WHERE at < now() - interval '15 minutes'");
  for (const [key, max] of keys) {
    const [{ n }] = await q<{ n: number }>("SELECT count(*)::int AS n FROM attempts WHERE key = $1", [key]);
    if (n >= max) return "Too many attempts. Wait 15 minutes, then try again.";
  }
  const [u] = await q<{ id: string; password_hash: string; active: boolean }>("SELECT id, password_hash, active FROM users WHERE email = $1", [email]);
  // Always verify something, so response time does not reveal which emails exist.
  const ok = await verify(u?.password_hash ?? (await (dummy ??= hash(randomUUID()))), password);
  if (!u || !ok || !u.active) {
    for (const [key] of keys) await q("INSERT INTO attempts (key) VALUES ($1)", [key]);
    return "That email and password don't match. Check them and try again.";
  }
  await q("DELETE FROM attempts WHERE key = $1", [`e:${email}`]);
  await startSession(u.id);
  return null;
}

export async function needsSetup() {
  return !(await q("SELECT 1 FROM users LIMIT 1")).length;
}
/** Hosted installations also need SETUP_CODE, so a stranger who finds the address first cannot claim it. */
export function setupCodeOk(code: string) {
  if (LOCAL || process.env.NODE_ENV !== "production") return true;
  const expected = process.env.SETUP_CODE;
  return !!expected && digest(code) === digest(expected);
}
export async function createFirstAdmin(name: string, email: string, password: string) {
  const id = randomUUID();
  const made = await q("INSERT INTO users (id, email, name, role, password_hash) SELECT $1, $2, $3, 'admin', $4 WHERE NOT EXISTS (SELECT 1 FROM users) RETURNING id", [id, email, name, await hash(password)]);
  if (!made.length) return false;
  await startSession(id);
  return true;
}
export async function changePassword(user: User, current: string, next: string) {
  const [u] = await q<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = $1", [user.id]);
  if (!(await verify(u.password_hash, current))) return false;
  await q("UPDATE users SET password_hash = $2 WHERE id = $1", [user.id, await hash(next)]);
  await q("DELETE FROM sessions WHERE user_id = $1", [user.id]);
  await startSession(user.id);
  return true;
}
