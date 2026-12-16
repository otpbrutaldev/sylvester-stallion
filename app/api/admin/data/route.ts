import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { bookings, chat, contact, giveaways, meetGreets, storeBackend } from "@/lib/store";
import { getContent } from "@/lib/content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Everything the desk needs in one shot. */
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const [bk, mg, threads, ms, gw, content] = await Promise.all([
    bookings.list(),
    meetGreets.list(),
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
    bookings: bk.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    meetGreets: mg.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    threads: withMessages.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    contact: ms.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    giveaways: gw.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    content,
  });
}
