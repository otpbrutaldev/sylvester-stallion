import { cookies } from "next/headers";
import { createHmac, pbkdf2Sync, timingSafeEqual } from "node:crypto";

/**
 * Built-in admin credential.
 *
 * The password is never stored in the repo — only a PBKDF2-SHA256 digest and
 * its salt. Env vars ADMIN_USER / ADMIN_PASSWORD (plaintext, checked first)
 * override the built-in pair.
 *
 * KDF params must stay in sync with whatever generated ADMIN_HASH:
 *   pbkdf2_hmac('sha256', password, salt, 210000, 32)
 */
const ADMIN_USER = process.env.ADMIN_USER ?? "stallion";
const ADMIN_PASS = process.env.ADMIN_PASSWORD ?? "";
const ADMIN_HASH =
  process.env.ADMIN_HASH ??
  "e3854af20f9d328345399b5ddc4f36093a20ad76e6b9b000f677ba2080124037";
const ADMIN_SALT = process.env.ADMIN_SALT ?? "31a18d080b5cd55c809cfb30884ed00a";
const ITERATIONS = 210_000;

/**
 * Session signing key. Prefer SESSION_SECRET; fall back to the plaintext
 * password when set, then to the digest constant so the built-in login works
 * with zero env. Rotating SESSION_SECRET invalidates every issued cookie.
 */
const SECRET = process.env.SESSION_SECRET || ADMIN_PASS || ADMIN_HASH;

const COOKIE = "ss_admin";
// Long-lived: the admin desk stays unlocked until Sign out is clicked. The UI
// also remembers the session in the device store, independent of this cookie.
const TTL_MS = 1000 * 60 * 60 * 24 * 400;

function digest(password: string, salt: string): Buffer {
  return pbkdf2Sync(password, salt, ITERATIONS, 32, "sha256");
}

export function verifyCredentials(username: string, password: string): boolean {
  if (username !== ADMIN_USER.toLowerCase()) return false;
  if (ADMIN_PASS) {
    const a = Buffer.from(password);
    const b = Buffer.from(ADMIN_PASS);
    return a.length === b.length && timingSafeEqual(a, b);
  }
  const got = digest(password, ADMIN_SALT);
  const want = Buffer.from(ADMIN_HASH, "hex");
  return got.length === want.length && timingSafeEqual(got, want);
}

/* ------------------------- stateless signed session ------------------------ */

function sign(payload: string): string {
  return createHmac("sha256", SECRET).update(payload).digest("base64url");
}

function makeToken(exp: number): string {
  const payload = Buffer.from(JSON.stringify({ u: ADMIN_USER, exp }), "utf8").toString(
    "base64url",
  );
  return `${payload}.${sign(payload)}`;
}

function readToken(token: string | undefined): boolean {
  if (!token) return false;
  const dot = token.indexOf(".");
  if (dot <= 0) return false;
  const payload = token.slice(0, dot);
  const given = token.slice(dot + 1);
  const want = sign(payload);
  if (given.length !== want.length) return false;
  if (!timingSafeEqual(Buffer.from(given), Buffer.from(want))) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      u?: unknown;
      exp?: unknown;
    };
    return data.u === ADMIN_USER && typeof data.exp === "number" && data.exp > Date.now();
  } catch {
    return false;
  }
}

export function sessionToken(): string | null {
  return cookies().get(COOKIE)?.value ?? null;
}

/** Server-side gate: true when the request carries a valid signed cookie. */
export async function isAdmin(): Promise<boolean> {
  return readToken(sessionToken() ?? undefined);
}

export function createSession(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + TTL_MS;
  return { token: makeToken(expiresAt), expiresAt };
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

export async function logout(): Promise<void> {
  clearSessionCookie();
}

export const ADMIN_COOKIE = COOKIE;
