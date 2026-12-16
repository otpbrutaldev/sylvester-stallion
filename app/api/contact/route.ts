import { NextResponse } from "next/server";
import { contact, newId } from "@/lib/store";
import { isEmail, str } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public contact form -> admin inbox. */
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
  const subject = str(b.subject, 160);
  const text = str(b.body, 4000);

  const fields: Record<string, string> = {};
  if (name.length < 2) fields.name = "Enter your name.";
  if (!isEmail(email)) fields.email = "Enter a valid email.";
  if (subject.length < 3) fields.subject = "Add a subject.";
  if (text.length < 5) fields.body = "Write a message.";
  if (Object.keys(fields).length > 0)
    return NextResponse.json({ error: "validation", fields }, { status: 422 });

  await contact.create({
    id: newId("ct"),
    name,
    email,
    subject,
    body: text,
    createdAt: new Date().toISOString(),
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
