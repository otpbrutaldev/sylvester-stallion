"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { AdminData } from "./types";
import { fmt, mutate, StatusPill, type AdminTab } from "./admin";
import { ContentEditor } from "./ContentEditor";
import { GiveawaysAdmin, GiftsPanel } from "./GiveawayAdmin";
import { InboxPanel } from "./InboxPanel";

export function AdminApp() {
  const router = useRouter();
  const [data, setData] = useState<AdminData | null>(null);
  const [tab, setTab] = useState<AdminTab>("overview");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/data", { cache: "no-store" });
      if (res.status === 401) {
        router.refresh();
        return;
      }
      if (!res.ok) {
        setError("Could not load the desk data.");
        return;
      }
      const json = (await res.json()) as AdminData;
      setData(json);
      setError("");
    } catch {
      setError("Network error loading the desk.");
    }
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  async function signOut() {
    await fetch("/api/admin/session", { method: "DELETE" });
    router.refresh();
  }

  async function act(payload: Record<string, unknown>) {
    setBusy(true);
    const res = await mutate(payload);
    setBusy(false);
    if (res.ok) await load();
    else setError(`Action failed: ${res.error ?? "unknown"}`);
  }

  const inboxCount = (data?.threads.length ?? 0) + (data?.contact.length ?? 0);

  if (error && !data) {
    return (
      <div className="wrap py-14">
        <div className="card">
          <p className="text-sm text-ember-500">{error}</p>
          <button type="button" className="btn-ghost mt-4" onClick={() => void load()}>Retry</button>
        </div>
      </div>
    );
  }

  if (!data) {
    return <div className="wrap py-14"><div className="card muted">Loading the desk…</div></div>;
  }

  const TABS: { id: AdminTab; label: string; badge?: number }[] = [
    { id: "overview", label: "Overview" },
    { id: "inbox", label: "Inbox", badge: inboxCount },
    { id: "bookings", label: "Bookings" },
    { id: "meet", label: "Meet & Greet" },
    { id: "giveaways", label: "Giveaways" },
    { id: "content", label: "Site Content" },
    { id: "design", label: "Gift Gallery" },
  ];

  const pendingBookings = data.bookings.filter((b) => b.status === "pending").length;
  const pendingMeet = data.meetGreets.filter((m) => m.status === "pending").length;

  return (
    <div className="wrap max-w-6xl py-10 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="chip">The desk · {data.backend === "upstash" ? "persistent" : "in-memory preview"}</div>
          <h1 className="h1 mt-3">Admin</h1>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn-ghost !py-2" onClick={() => void load()}>Refresh</button>
          <button type="button" className="btn-ghost !py-2" onClick={() => void signOut()}>Sign out</button>
        </div>
      </div>

      {data.backend !== "upstash" && (
        <p className="mt-4 rounded-xl border border-gold-500/30 bg-gold-500/10 px-4 py-3 text-xs text-gold-300">
          In-memory store active. Bookings, inbox, content and uploads reset on cold start. Add KV_REST_API_URL and KV_REST_API_TOKEN in Vercel to persist.
        </p>
      )}

      {error && <p className="mt-4 rounded-lg border border-ember-500/40 bg-ember-500/10 px-4 py-3 text-sm text-ember-500">{error}</p>}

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
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <button type="button" onClick={() => setTab("inbox")} className="card text-left hover:border-gold-500/40">
                <div className="label">Inbox</div>
                <div className="font-display text-3xl font-bold text-white">{inboxCount}</div>
                <div className="mt-1 text-xs text-white/40">{data.threads.length} chats · {data.contact.length} contacts</div>
              </button>
              <button type="button" onClick={() => setTab("bookings")} className="card text-left hover:border-gold-500/40">
                <div className="label">Bookings</div>
                <div className="font-display text-3xl font-bold text-white">{data.bookings.length}</div>
                <div className="mt-1 text-xs text-gold-300">{pendingBookings} pending</div>
              </button>
              <button type="button" onClick={() => setTab("meet")} className="card text-left hover:border-gold-500/40">
                <div className="label">Meet &amp; greet</div>
                <div className="font-display text-3xl font-bold text-white">{data.meetGreets.length}</div>
                <div className="mt-1 text-xs text-gold-300">{pendingMeet} pending</div>
              </button>
              <button type="button" onClick={() => setTab("giveaways")} className="card text-left hover:border-gold-500/40">
                <div className="label">Giveaways</div>
                <div className="font-display text-3xl font-bold text-white">{data.giveaways.length}</div>
                <div className="mt-1 text-xs text-white/40">{data.giveaways.reduce((n, g) => n + g.entries.length, 0)} entries</div>
              </button>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <div className="label">Latest bookings</div>
                <div className="space-y-2">
                  {data.bookings.slice(0, 5).map((b) => (
                    <div key={b.id} className="card flex items-center justify-between gap-3 !p-4">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-white">{b.name}</div>
                        <div className="truncate text-xs text-white/45">{b.date} {b.slot} · {b.tier}</div>
                      </div>
                      <StatusPill status={b.status} />
                    </div>
                  ))}
                  {data.bookings.length === 0 && <div className="card muted">No bookings yet.</div>}
                </div>
              </div>
              <div>
                <div className="label">Latest inbox</div>
                <div className="space-y-2">
                  {[...data.threads.map((t) => ({ id: t.id, name: t.name, sub: t.topic, at: t.createdAt })),
                    ...data.contact.map((c) => ({ id: c.id, name: c.name, sub: c.subject, at: c.createdAt }))]
                    .sort((a, b) => b.at.localeCompare(a.at))
                    .slice(0, 5)
                    .map((m) => (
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
            </div>
          </div>
        )}

        {tab === "inbox" && <InboxPanel data={data} onChanged={() => void load()} />}

        {tab === "bookings" && (
          <div className="space-y-3">
            {data.bookings.length === 0 && <div className="card muted">No bookings yet.</div>}
            {data.bookings.map((b) => (
              <div key={b.id} className="card !p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-white">{b.name}</div>
                    <a href={`mailto:${b.email}`} className="text-xs text-gold-300 hover:underline">{b.email}</a>
                    <div className="mt-1 text-sm text-white/60">
                      {b.date} · {b.slot} EST · <span className="capitalize">{b.tier}</span>
                    </div>
                    {b.notes && <p className="mt-2 max-w-2xl whitespace-pre-wrap text-sm text-white/50">{b.notes}</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill status={b.status} />
                    {(["confirmed", "pending", "declined"] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        disabled={busy || b.status === s}
                        className={`btn-ghost !px-3 !py-1.5 !text-xs ${s === "declined" ? "!text-ember-500" : ""}`}
                        onClick={() => void act({ kind: "booking_status", id: b.id, status: s })}
                      >
                        {s}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={busy}
                      className="btn-ghost !px-3 !py-1.5 !text-xs !text-ember-500"
                      onClick={() => void act({ kind: "booking_delete", id: b.id })}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "meet" && (
          <div className="space-y-3">
            {data.meetGreets.length === 0 && <div className="card muted">No reservations yet.</div>}
            {data.meetGreets.map((m) => (
              <div key={m.id} className="card !p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-white">{m.name}</div>
                    <a href={`mailto:${m.email}`} className="text-xs text-gold-300 hover:underline">{m.email}</a>
                    <div className="mt-1 text-sm text-white/60">
                      {m.city} · {m.date} · {m.guests} guest{m.guests === 1 ? "" : "s"}
                    </div>
                    {m.notes && <p className="mt-2 max-w-2xl whitespace-pre-wrap text-sm text-white/50">{m.notes}</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill status={m.status} />
                    {(["confirmed", "pending", "declined"] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        disabled={busy || m.status === s}
                        className={`btn-ghost !px-3 !py-1.5 !text-xs ${s === "declined" ? "!text-ember-500" : ""}`}
                        onClick={() => void act({ kind: "meet_status", id: m.id, status: s })}
                      >
                        {s}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={busy}
                      className="btn-ghost !px-3 !py-1.5 !text-xs !text-ember-500"
                      onClick={() => void act({ kind: "meet_delete", id: m.id })}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "giveaways" && <GiveawaysAdmin data={data} onChanged={() => void load()} />}
        {tab === "content" && <ContentEditor content={data.content} onSaved={() => void load()} />}
        {tab === "design" && <GiftsPanel data={data} onChanged={() => void load()} />}
      </div>
    </div>
  );
}
