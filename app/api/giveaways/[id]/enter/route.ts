import { NextResponse } from "next/server";
import { giveaways, newId } from "@/lib/store";
import { isEmail, str } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/giveaways/[id]/enter — public entry. */
export async function POST(
  req: Request,
  { params }: { params: { id: string } },
) {
  const id = params.id;
  if (!/^gw_[a-z0-9]{6,20}$/.test(id)) {
    return NextResponse.json({ error: "bad_id" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const b = body as Record<string, unknown>;
  const name = str(b.name, 120);
  const email = str(b.email, 200).toLowerCase();

  const fields: Record<string, string> = {};
  if (name.length < 2) fields.name = "Enter your name.";
  if (!isEmail(email)) fields.email = "Enter a valid email.";
  if (Object.keys(fields).length > 0) {
    return NextResponse.json({ error: "validation", fields }, { status: 422 });
  }

  const result = await giveaways.enter(id, {
    id: newId("en"),
    name,
    email,
    createdAt: new Date().toISOString(),
  });

  if (!result.ok) {
    const status = result.reason === "not_found" ? 404 : 409;
    return NextResponse.json({ error: result.reason }, { status });
  }

  return NextResponse.json(
    { ok: true, entries: result.giveaway.entries.length },
    { status: 201 },
  );
}
