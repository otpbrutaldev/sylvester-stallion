import { NextResponse } from "next/server";
import { giveaways } from "@/lib/store";
import { isAdmin } from "@/lib/auth";
import { requireAdmin } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/giveaways/[id]/draw — admin only, picks a winner. */
export async function POST(
  req: Request,
  { params }: { params: { id: string } },
) {
  if (!(await isAdmin()) && !requireAdmin(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const id = params.id;
  if (!/^gw_[a-z0-9]{6,20}$/.test(id)) {
    return NextResponse.json({ error: "bad_id" }, { status: 400 });
  }
  const result = await giveaways.draw(id);
  if (!result) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (!result.winner) {
    return NextResponse.json({ error: "no_entries" }, { status: 409 });
  }
  return NextResponse.json({ ok: true, winner: result.winner });
}
