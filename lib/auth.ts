import { cookies } from "next/headers";
import { pbkdf2Sync, randomBytes, timingSafeEqual } from "node:crypto";
import { sessions } from "./store";

/**
 * Built-in admin credential.
 *
 * The password is never stored in the repo — only a PBKDF2-SHA256 digest and
 * its salt. Env vars ADMIN_USER / ADMIN_PASSWORD (plaintext, checked first)
 * override the built-in pair.
 *
 * KDF params must stay in sync with whatever generated ADMIN_HASH:
 *   pbkdf2(password, salt, 210000, 32, sha256)
 */
const ADMIN_USER = process.env.ADMIN_USER ?? "stallion";
const ADMIN_PASS = process.env.ADMIN_PASSWORD ?? "";
const ADMIN_HASH =
  process.env.ADMIN_HASH ??
  "e3854af20f9d328345399b5ddc4f36093a20ad76e6b9b000f677ba2080124037";
const ADMIN_SALT = process.env.ADMIN_SALT ?? "31a18d080b5cd55c809cfb30884ed00a";
const ITERATIONS = 210_000;
const COOKIE = "ss_admin";
const TTL_MS = 1000 * 60 * 60 * 12;

function digest(password: string, salt: string): Buffer {
  return pbkdf2Sync(password, salt, ITERATIONS, 32, "sha256");
}

export function verifyCredentials(username: string, password: string): boolean {
  if (username !== ADMIN_USER) return false;
  if (ADMIN_PASS) {
    const a = Buffer.from(password);
    const b = Buffer.from(ADMIN_PASS);
    return a.length === b.length && timingSafeEqual(a, b);
  }
  const got = digest(password, ADMIN_SALT);
  const want = Buffer.from(ADMIN_HASH, "hex");
  return got.length === want.length && timingSafeEqual(got, want);
}

export async function createSession(): Promise<{ token: string; expiresAt: number }> {
  const token = randomBytes(32).toString("hex");
  const expiresAt = Date.now() + TTL_MS;
  await sessions.put(token, expiresAt);
  return { token, expiresAt };
}

export function setSessionCookie(token: string, expiresAt: number): void {
  cookies().set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expiresAt),
  });
}

export function clearSessionCookie(): void {
  cookies().set(COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
}

export function sessionToken(): string | null {
  return cookies().get(COOKIE)?.value ?? null;
}

/** Server-side gate: true when the request carries a live admin session. */
export async function isAdmin(): Promise<boolean> {
  const token = sessionToken();
  if (!token) return false;
  return sessions.check(token);
}

export async function logout(): Promise<void> {
  const token = sessionToken();
  if (token) await sessions.drop(token);
  clearSessionCookie();
}

export const ADMIN_COOKIE = COOKIE;
