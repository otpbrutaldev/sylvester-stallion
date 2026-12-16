import { NextResponse } from "next/server";
import { bookings, newId } from "@/lib/store";
import { getContent } from "@/lib/content";
import { isAdmin } from "@/lib/auth";
import { isDate, isEmail, isFutureDate, isSlot, requireAdmin, str } from "@/lib/validate";
import type { Booking } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!(await isAdmin()) && !requireAdmin(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const all = await bookings.list();
  all.sort((a, b) => a.date.localeCompare(b.date) || a.slot.localeCompare(b.slot));
  return NextResponse.json({ bookings: all });
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const b = body as Record<string, unknown>;
  const name = str(b.name, 120);
  const email = str(b.email, 200).toLowerCase();
  const tier = str(b.tier, 40);
  const date = str(b.date, 10);
  const slot = str(b.slot, 5);
  const notes = str(b.notes, 1000);

  const content = await getContent();
  const tierIds = content.tiers.map((t) => t.id);
  const slots: string[] = content.slots;

  const fields: Record<string, string> = {};
  if (name.length < 2) fields.name = "Enter your full name.";
  if (!isEmail(email)) fields.email = "Enter a valid email.";
  if (!tierIds.includes(tier)) fields.tier = "Pick a tier.";
  if (!isDate(date)) fields.date = "Pick a date.";
  else if (!isFutureDate(date)) fields.date = "Pick a future date.";
  if (!isSlot(slot) || !slots.includes(slot)) fields.slot = "Pick an open time slot.";
  if (Object.keys(fields).length > 0) {
    return NextResponse.json({ error: "validation", fields }, { status: 422 });
  }

  const existing = await bookings.list();
  const clash = existing.some(
    (x) => x.date === date && x.slot === slot && x.status !== "declined",
  );
  if (clash) {
    return NextResponse.json(
      { error: "slot_taken", fields: { slot: "That slot just went. Pick another." } },
      { status: 409 },
    );
  }

  const booking: Booking = {
    id: newId("bk"),
    name,
    email,
    tier,
    date,
    slot,
    notes,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  await bookings.create(booking);

  return NextResponse.json(
    {
      ok: true,
      booking: { id: booking.id, date: booking.date, slot: booking.slot, tier: booking.tier },
    },
    { status: 201 },
  );
}
