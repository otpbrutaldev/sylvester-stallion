"use client";

import { useState, type FormEvent } from "react";
import type { AdminData } from "./types";
import { fmt, mutate } from "./admin";

export function InboxPanel({
  data,
  onChanged,
}: {
  data: AdminData;
  onChanged: () => void;
}) {
  const [selected, setSelected] = useState<{ type: "thread" | "contact"; id: string } | null>(null);
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  type InboxItem = {
    type: "thread" | "contact";
    id: string;
    from: string;
    email: string;
    subject: string;
    body: string;
    createdAt: string;
    count: number;
  };

  const items: InboxItem[] = [
    ...data.threads.map((t) => {
      const last = t.messages[t.messages.length - 1];
      return {
        type: "thread" as const,
        id: t.id,
        from: t.name,
        email: t.email,
        subject: t.topic,
        body: last?.body ?? "",
        createdAt: last?.createdAt ?? t.createdAt,
        count: t.messages.length,
      };
    }),
    ...data.contact.map((c) => ({
      type: "contact" as const,
      id: c.id,
      from: c.name,
      email: c.email,
      subject: c.subject,
      body: c.body,
      createdAt: c.createdAt,
      count: 1,
    })),
  ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const activeThread =
    selected?.type === "thread" ? data.threads.find((t) => t.id === selected.id) : null;
  const activeContact =
    selected?.type === "contact" ? data.contact.find((c) => c.id === selected.id) : null;

  async function sendReply(e: FormEvent) {
    e.preventDefault();
    if (!activeThread || !reply.trim()) return;
    setBusy(true);
    setError("");
    const res = await mutate({ kind: "thread_reply", id: activeThread.id, body: reply });
    setBusy(false);
    if (!res.ok) {
      setError("Reply failed to send.");
      return;
    }
    setReply("");
    onChanged();
  }

  async function remove() {
    if (!selected) return;
    setBusy(true);
    const res = await mutate(
      selected.type === "thread"
        ? { kind: "thread_delete", id: selected.id }
        : { kind: "contact_delete", id: selected.id },
    );
    setBusy(false);
    if (res.ok) {
      setSelected(null);
      onChanged();
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
      <div>
        <div className="mb-3 text-xs uppercase tracking-wider text-white/35">
          {items.length} message{items.length === 1 ? "" : "s"}
        </div>
        <div className="space-y-2">
          {items.length === 0 && <div className="card muted">Inbox is empty.</div>}
          {items.map((it) => {
            const active = selected?.id === it.id;
            return (
              <button
                key={`${it.type}-${it.id}`}
                type="button"
                onClick={() => {
                  setSelected({ type: it.type, id: it.id });
                  setReply("");
                  setError("");
                }}
                className={[
                  "w-full rounded-xl border p-4 text-left transition",
                  active
                    ? "border-gold-500/60 bg-gold-500/10"
                    : "border-white/10 bg-ink-800/60 hover:border-white/25",
                ].join(" ")}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate text-sm font-semibold text-white">{it.from}</span>
                  <span className="shrink-0 text-[11px] text-white/35">{fmt(it.createdAt)}</span>
                </div>
                <div className="mt-0.5 truncate text-xs text-gold-300/80">
                  {it.type === "thread" ? `Chat · ${it.subject}` : `Contact · ${it.subject}`}
                </div>
                <div className="mt-1 truncate text-sm text-white/50">{it.body}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="card">
        {!selected && <div className="muted">Pick a message to read it.</div>}

        {activeThread && (
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold text-white">{activeThread.name}</div>
                <a href={`mailto:${activeThread.email}`} className="text-xs text-gold-300 hover:underline">
                  {activeThread.email}
                </a>
                <div className="mt-1 text-xs text-white/40">Chat thread · {activeThread.topic}</div>
              </div>
              <button type="button" className="chip !text-ember-500" onClick={() => void remove()} disabled={busy}>
                Delete
              </button>
            </div>

            <div className="mt-4 max-h-[360px] space-y-3 overflow-y-auto rounded-xl border border-white/10 bg-ink-900/60 p-4">
              {activeThread.messages.map((m) => (
                <div key={m.id} className={`flex ${m.from === "fan" ? "justify-start" : "justify-end"}`}>
                  <div className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${m.from === "fan" ? "border border-white/10 bg-ink-800 text-white/80" : "bg-gold-500/15 text-white"}`}>
                    <div className="mb-0.5 text-[10px] uppercase tracking-wider text-white/35">
                      {m.from === "fan" ? activeThread.name : "Sylvester"}
                    </div>
                    <div className="whitespace-pre-wrap break-words">{m.body}</div>
                    <div className="mt-1 text-[10px] text-white/25">{fmt(m.createdAt)}</div>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={sendReply} className="mt-4 space-y-3">
              <textarea
                className="input min-h-[90px] resize-y"
                placeholder="Reply as Sylvester…"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                maxLength={4000}
              />
              {error && <p className="text-xs text-ember-500">{error}</p>}
              <button type="submit" className="btn-gold" disabled={busy || reply.trim().length === 0}>
                {busy ? "Sending…" : "Send reply"}
              </button>
            </form>
          </div>
        )}

        {activeContact && (
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold text-white">{activeContact.name}</div>
                <a href={`mailto:${activeContact.email}`} className="text-xs text-gold-300 hover:underline">
                  {activeContact.email}
                </a>
                <div className="mt-1 text-xs text-white/40">Contact · {activeContact.subject}</div>
              </div>
              <button type="button" className="chip !text-ember-500" onClick={() => void remove()} disabled={busy}>
                Delete
              </button>
            </div>
            <div className="mt-4 whitespace-pre-wrap rounded-xl border border-white/10 bg-ink-900/60 p-4 text-sm text-white/80">
              {activeContact.body}
            </div>
            <div className="mt-4 text-xs text-white/35">{fmt(activeContact.createdAt)}</div>
            <a href={`mailto:${activeContact.email}?subject=Re: ${encodeURIComponent(activeContact.subject)}`} className="btn-gold mt-4">
              Reply by email
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
