import { NextResponse } from "next/server";
import { createSession, isAdmin, logout, setSessionCookie, verifyCredentials } from "@/lib/auth";
import { str } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ authed: await isAdmin() });
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const b = body as Record<string, unknown>;
  const username = str(b.username, 80).toLowerCase();
  const password = str(b.password, 200);

  if (!username || !password) {
    return NextResponse.json(
      { error: "validation", fields: { password: "Username and password required." } },
      { status: 422 },
    );
  }
  if (!verifyCredentials(username, password)) {
    // Uniform failure: no hint about which half was wrong.
    return NextResponse.json({ error: "bad_credentials" }, { status: 401 });
  }

  const { token, expiresAt } = createSession();
  setSessionCookie(token, expiresAt);
  return NextResponse.json({ ok: true, expiresAt });
}

export async function DELETE() {
  await logout();
  return NextResponse.json({ ok: true });
}
