"use client";

import { useState } from "react";
import {
  clearAdminSession,
  useContactMessages,
  useGiveaways,
  useMessagesMap,
  useThreads,
} from "@/lib/deviceStore";
import { fmt, type AdminTab } from "./admin";
import { ContentEditor } from "./ContentEditor";
import { GiveawaysAdmin, GiftsPanel } from "./GiveawayAdmin";
import { InboxPanel } from "./InboxPanel";

export function AdminApp() {
  const [tab, setTab] = useState<AdminTab>("overview");

  const threads = useThreads();
  const messagesMap = useMessagesMap();
  const contact = useContactMessages();
  const giveaways = useGiveaways();

  const threadsWithMessages = threads.map((t) => ({
    ...t,
    messages: messagesMap[t.id] ?? [],
  }));
  const inboxCount = threads.length + contact.length;

  function signOut() {
    clearAdminSession();
    // Also drop the optional server cookie so API routes lock too.
    fetch("/api/admin/session", { method: "DELETE" }).catch(() => {});
  }

  const TABS: { id: AdminTab; label: string; badge?: number }[] = [
    { id: "overview", label: "Overview" },
    { id: "inbox", label: "Inbox", badge: inboxCount },
    { id: "giveaways", label: "Giveaways" },
    { id: "content", label: "Site Content" },
    { id: "design", label: "Gift Gallery" },
  ];

  const liveDraws = giveaways.filter(
    (g) => !g.winner && new Date(g.closesAt).getTime() > Date.now(),
  );
  const totalEntries = giveaways.reduce((n, g) => n + g.entries.length, 0);
  const recentInbox = [
    ...threads.map((t) => ({ id: t.id, name: t.name, sub: t.topic, at: t.createdAt })),
    ...contact.map((c) => ({ id: c.id, name: c.name, sub: c.subject, at: c.createdAt })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 5);
  const recentDraws = [...giveaways]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  return (
    <div className="wrap max-w-6xl py-10 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="chip">The desk · saved on this device</div>
          <h1 className="h1 mt-3">Admin</h1>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn-ghost !py-2" onClick={signOut}>Sign out</button>
        </div>
      </div>

      <p className="mt-4 rounded-xl border border-gold-500/30 bg-gold-500/10 px-4 py-3 text-xs text-gold-300">
        Device storage is active — no API key needed. Messages, photos, gifts, giveaways and site content stay in this browser on this device until you clear browser data. Your admin session stays unlocked until you click Sign out.
      </p>

      <div className="mt-6 flex flex-wrap gap-2 border-b border-white/10 pb-3">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={[
              "rounded-lg px-3.5 py-2 text-sm transition",
              tab === t.id ? "bg-gold-500/15 text-gold-300" : "text-white/55 hover:bg-white/5 hover:text-white",
            ].join(" ")}
          >
            {t.label}
            {t.badge !== undefined && t.badge > 0 && (
              <span className="ml-1.5 rounded-full bg-gold-500/25 px-1.5 py-0.5 text-[10px] font-bold text-gold-300">
                {t.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="mt-7">
        {tab === "overview" && (
          <div className="space-y-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <button type="button" onClick={() => setTab("inbox")} className="card text-left hover:border-gold-500/40">
                <div className="label">Inbox</div>
                <div className="font-display text-3xl font-bold text-white">{inboxCount}</div>
                <div className="mt-1 text-xs text-white/40">{threads.length} chats · {contact.length} contacts</div>
              </button>
              <button type="button" onClick={() => setTab("giveaways")} className="card text-left hover:border-gold-500/40">
                <div className="label">Giveaways</div>
                <div className="font-display text-3xl font-bold text-white">{giveaways.length}</div>
                <div className="mt-1 text-xs text-white/40">{totalEntries} entries</div>
              </button>
              <button type="button" onClick={() => setTab("giveaways")} className="card text-left hover:border-gold-500/40">
                <div className="label">Live draws</div>
                <div className="font-display text-3xl font-bold text-white">{liveDraws.length}</div>
                <div className="mt-1 text-xs text-gold-300">Open right now</div>
              </button>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <div className="label">Latest inbox</div>
                <div className="space-y-2">
                  {recentInbox.map((m) => (
                    <div key={m.id} className="card flex items-center justify-between gap-3 !p-4">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-white">{m.name}</div>
                        <div className="truncate text-xs text-white/45">{m.sub}</div>
                      </div>
                      <span className="shrink-0 text-[11px] text-white/35">{fmt(m.at)}</span>
                    </div>
                  ))}
                  {inboxCount === 0 && <div className="card muted">Inbox is empty.</div>}
                </div>
              </div>
              <div>
                <div className="label">Latest giveaways</div>
                <div className="space-y-2">
                  {recentDraws.map((g) => {
                    const closed = Boolean(g.winner) || new Date(g.closesAt).getTime() < Date.now();
                    return (
                      <div key={g.id} className="card flex items-center justify-between gap-3 !p-4">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-white">{g.title}</div>
                          <div className="truncate text-xs text-white/45">{g.prize} · {g.entries.length} entries</div>
                        </div>
                        <span className={`chip shrink-0 ${closed ? "!text-white/40" : "!text-gold-300"}`}>
                          {closed ? "Closed" : "Open"}
                        </span>
                      </div>
                    );
                  })}
                  {giveaways.length === 0 && <div className="card muted">No draws yet.</div>}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "inbox" && <InboxPanel />}
        {tab === "giveaways" && <GiveawaysAdmin />}
        {tab === "content" && <ContentEditor />}
        {tab === "design" && <GiftsPanel />}
      </div>
    </div>
  );
}
