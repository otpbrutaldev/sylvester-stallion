import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { chat, contact, giveaways, storeBackend } from "@/lib/store";
import { getContent } from "@/lib/contentServer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Everything the desk needs in one shot. */
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const [threads, ms, gw, content] = await Promise.all([
    chat.threads(),
    contact.list(),
    giveaways.list(),
    getContent(),
  ]);

  // Pull messages per thread. Bounded: the desk is a single operator's view.
  const withMessages = await Promise.all(
    threads.slice(0, 200).map(async (t) => ({
      ...t,
      messages: await chat.messages(t.id),
    })),
  );

  return NextResponse.json({
    backend: storeBackend,
    threads: withMessages.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    contact: ms.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    giveaways: gw.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    content,
  });
}
