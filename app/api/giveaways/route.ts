import { NextResponse } from "next/server";
import { giveaways, newId } from "@/lib/store";
import { isAdmin } from "@/lib/auth";
import { requireAdmin, str } from "@/lib/validate";
import type { Giveaway } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const all = await giveaways.list();
  // Public view: no emails, just counts, the prize image, and the winner.
  const open = all
    .map((g) => ({
      id: g.id,
      title: g.title,
      prize: g.prize,
      image: g.image,
      closesAt: g.closesAt,
      entries: g.entries.length,
      winner: g.winner,
      closed: Boolean(g.winner) || new Date(g.closesAt).getTime() < Date.now(),
    }))
    .sort((a, b) => a.closesAt.localeCompare(b.closesAt));
  return NextResponse.json({ giveaways: open });
}

/** POST /api/giveaways — admin only (cookie session or x-admin-key header). */
export async function POST(req: Request) {
  if (!(await isAdmin()) && !requireAdmin(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const b = body as Record<string, unknown>;
  const title = str(b.title, 160);
  const prize = str(b.prize, 240);
  const closesAt = new Date(str(b.closesAt, 40));
  const image = typeof b.image === "string" && b.image.startsWith("data:image/") ? b.image : null;

  const fields: Record<string, string> = {};
  if (title.length < 4) fields.title = "Title the giveaway.";
  if (prize.length < 4) fields.prize = "Name the prize.";
  if (Number.isNaN(closesAt.getTime())) fields.closesAt = "Valid ISO date required.";

  if (Object.keys(fields).length > 0) {
    return NextResponse.json({ error: "validation", fields }, { status: 422 });
  }

  const g: Giveaway = {
    id: newId("gw"),
    title,
    prize,
    image,
    closesAt: closesAt.toISOString(),
    entries: [],
    winner: null,
    createdAt: new Date().toISOString(),
  };
  await giveaways.create(g);
  return NextResponse.json({ ok: true, giveaway: g }, { status: 201 });
}
