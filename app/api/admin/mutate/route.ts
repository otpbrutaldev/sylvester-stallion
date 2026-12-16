import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { bookings, chat, contact, giveaways, meetGreets, newId } from "@/lib/store";
import { str } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Kind =
  | "booking_status"
  | "meet_status"
  | "booking_delete"
  | "meet_delete"
  | "thread_reply"
  | "thread_delete"
  | "contact_delete"
  | "giveaway_create"
  | "giveaway_draw"
  | "giveaway_delete";

/** One write endpoint for the desk. Every branch re-checks the session. */
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const b = body as Record<string, unknown>;
  const kind = str(b.kind, 40) as Kind;
  const id = str(b.id, 60);

  switch (kind) {
    case "booking_status": {
      const status = str(b.status, 12);
      if (!["pending", "confirmed", "declined"].includes(status))
        return NextResponse.json({ error: "bad_status" }, { status: 422 });
      const updated = await bookings.update(id, {
        status: status as "pending" | "confirmed" | "declined",
      });
      if (!updated) return NextResponse.json({ error: "not_found" }, { status: 404 });
      return NextResponse.json({ ok: true, booking: updated });
    }

    case "meet_status": {
      const status = str(b.status, 12);
      if (!["pending", "confirmed", "declined"].includes(status))
        return NextResponse.json({ error: "bad_status" }, { status: 422 });
      const updated = await meetGreets.update(id, {
        status: status as "pending" | "confirmed" | "declined",
      });
      if (!updated) return NextResponse.json({ error: "not_found" }, { status: 404 });
      return NextResponse.json({ ok: true, meetGreet: updated });
    }

    case "booking_delete":
      await bookings.remove(id);
      return NextResponse.json({ ok: true });

    case "meet_delete":
      await meetGreets.remove(id);
      return NextResponse.json({ ok: true });

    case "thread_reply": {
      const text = str(b.body, 4000);
      if (!text) return NextResponse.json({ error: "empty" }, { status: 422 });
      const thread = await chat.findThread(id);
      if (!thread) return NextResponse.json({ error: "not_found" }, { status: 404 });
      await chat.addMessage({
        id: newId("ms"),
        threadId: id,
        from: "sylvester",
        body: text,
        createdAt: new Date().toISOString(),
      });
      return NextResponse.json({ ok: true });
    }

    case "thread_delete":
      await chat.removeThread(id);
      return NextResponse.json({ ok: true });

    case "contact_delete":
      await contact.remove(id);
      return NextResponse.json({ ok: true });

    case "giveaway_create": {
      const title = str(b.title, 160);
      const prize = str(b.prize, 240);
      const closesAt = new Date(str(b.closesAt, 40));
      const image = typeof b.image === "string" && b.image.startsWith("data:image/") ? b.image : null;

      const fields: Record<string, string> = {};
      if (title.length < 3) fields.title = "Title required.";
      if (prize.length < 3) fields.prize = "Prize required.";
      if (Number.isNaN(closesAt.getTime())) fields.closesAt = "Valid date required.";
      if (Object.keys(fields).length > 0)
        return NextResponse.json({ error: "validation", fields }, { status: 422 });

      const created = await giveaways.create({
        id: newId("gw"),
        title,
        prize,
        image,
        closesAt: closesAt.toISOString(),
        entries: [],
        winner: null,
        createdAt: new Date().toISOString(),
      });
      return NextResponse.json({ ok: true, giveaway: created[created.length - 1] }, { status: 201 });
    }

    case "giveaway_draw": {
      const result = await giveaways.draw(id);
      if (!result) return NextResponse.json({ error: "not_found" }, { status: 404 });
      if (!result.winner) return NextResponse.json({ error: "no_entries" }, { status: 409 });
      return NextResponse.json({ ok: true, winner: result.winner });
    }

    case "giveaway_delete":
      await giveaways.remove(id);
      return NextResponse.json({ ok: true });

    default:
      return NextResponse.json({ error: "unknown_kind" }, { status: 400 });
  }
}
