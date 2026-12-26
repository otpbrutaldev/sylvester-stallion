import { NextResponse } from "next/server";
import { chat, newId } from "@/lib/store";
import { isAdmin } from "@/lib/auth";
import { isEmail, imageDataUrl, str } from "@/lib/validate";
import type { ChatMessage, ChatThread } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/chat?thread=<id> — messages for a thread. */
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("thread") ?? "";
  if (!/^th_[a-z0-9]{6,20}$/.test(id)) {
    return NextResponse.json({ error: "bad_thread" }, { status: 400 });
  }
  const thread = await chat.findThread(id);
  if (!thread) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const messages = await chat.messages(id);
  return NextResponse.json({ thread, messages });
}

/** POST /api/chat — open a thread. */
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
  const topic = str(b.topic, 300);

  const fields: Record<string, string> = {};
  if (name.length < 2) fields.name = "Enter your name.";
  if (!isEmail(email)) fields.email = "Enter a valid email.";
  if (topic.length < 4) fields.topic = "Give the thread a topic.";

  if (Object.keys(fields).length > 0) {
    return NextResponse.json({ error: "validation", fields }, { status: 422 });
  }

  const thread: ChatThread = {
    id: newId("th"),
    name,
    email,
    topic,
    createdAt: new Date().toISOString(),
  };

  await chat.createThread(thread);

  const opening: ChatMessage = {
    id: newId("ms"),
    threadId: thread.id,
    from: "fan",
    body: topic,
    createdAt: new Date().toISOString(),
  };
  await chat.addMessage(opening);

  return NextResponse.json({ ok: true, thread }, { status: 201 });
}

/** PUT /api/chat — post a message. Admin replies with x-admin-key. */
export async function PUT(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const b = body as Record<string, unknown>;
  const threadId = str(b.threadId, 40);
  const text = str(b.body, 4000);
  const image = imageDataUrl(b.image);
  // Only an admin session may post as Sylvester. Anything else is a fan message.
  const asAdmin = await isAdmin();

  if (!/^th_[a-z0-9]{6,20}$/.test(threadId)) {
    return NextResponse.json({ error: "bad_thread" }, { status: 400 });
  }
  if (!text && !image) {
    return NextResponse.json({ error: "empty", fields: { body: "Type something." } }, { status: 422 });
  }

  const thread = await chat.findThread(threadId);
  if (!thread) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const message: ChatMessage = {
    id: newId("ms"),
    threadId,
    from: asAdmin ? "sylvester" : "fan",
    body: text,
    image,
    createdAt: new Date().toISOString(),
  };
  await chat.addMessage(message);

  return NextResponse.json({ ok: true, message }, { status: 201 });
}
