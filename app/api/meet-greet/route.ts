import { NextResponse } from "next/server";
import { meetGreets, newId } from "@/lib/store";
import { getContent } from "@/lib/content";
import { isAdmin } from "@/lib/auth";
import { isDate, isEmail, isFutureDate, num, requireAdmin, str } from "@/lib/validate";
import type { MeetGreet } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!(await isAdmin()) && !requireAdmin(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const all = await meetGreets.list();
  all.sort((a, b) => a.date.localeCompare(b.date));
  return NextResponse.json({ meetGreets: all });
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
  const city = str(b.city, 120);
  const date = str(b.date, 10);
  const guests = num(b.guests ?? 1, 1, 8);
  const notes = str(b.notes, 1000);
  const content = await getContent();

  const fields: Record<string, string> = {};
  if (name.length < 2) fields.name = "Enter your full name.";
  if (!isEmail(email)) fields.email = "Enter a valid email.";
  if (!content.cities.includes(city)) fields.city = "Pick a city.";
  if (!isDate(date)) fields.date = "Pick a date.";
  else if (!isFutureDate(date)) fields.date = "Pick a future date.";
  if (guests === null) fields.guests = "Between 1 and 8 guests.";
  if (Object.keys(fields).length > 0) {
    return NextResponse.json({ error: "validation", fields }, { status: 422 });
  }

  const existing = await meetGreets.list();
  const sameEvent = existing.filter(
    (m) => m.city === city && m.date === date && m.status !== "declined",
  );
  const seatsTaken = sameEvent.reduce((sum, m) => sum + m.guests, 0);
  if (seatsTaken + (guests as number) > content.capacity) {
    return NextResponse.json(
      {
        error: "capacity",
        fields: { city: "That date is full. Try another city or date." },
      },
      { status: 409 },
    );
  }

  const record: MeetGreet = {
    id: newId("mg"),
    name,
    email,
    city,
    date,
    guests: guests as number,
    notes,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  await meetGreets.create(record);

  return NextResponse.json(
    { ok: true, meetGreet: { id: record.id, city: record.city, date: record.date } },
    { status: 201 },
  );
}
