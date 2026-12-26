"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  addMessage,
  deleteContactMessage,
  deleteThread,
  isQuotaError,
  useContactMessages,
  useMessagesMap,
  useThreads,
} from "@/lib/deviceStore";
import { compressImage, ImageError } from "@/lib/image";
import { fmt } from "./admin";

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

export function InboxPanel() {
  const threads = useThreads();
  const messagesMap = useMessagesMap();
  const contact = useContactMessages();

  const [selected, setSelected] = useState<{ type: "thread" | "contact"; id: string } | null>(null);
  const [reply, setReply] = useState("");
  const [replyImage, setReplyImage] = useState<string | null>(null);
  const [imgBusy, setImgBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const threadRows = threads.map((t) => ({ ...t, messages: messagesMap[t.id] ?? [] }));

  const items: InboxItem[] = [
    ...threadRows.map((t) => {
      const last = t.messages[t.messages.length - 1];
      return {
        type: "thread" as const,
        id: t.id,
        from: t.name,
        email: t.email,
        subject: t.topic,
        body: last?.body || (last?.image ? "Photo" : ""),
        createdAt: last?.createdAt ?? t.createdAt,
        count: t.messages.length,
      };
    }),
    ...contact.map((c) => ({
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
    selected?.type === "thread" ? threadRows.find((t) => t.id === selected.id) ?? null : null;
  const activeContact =
    selected?.type === "contact" ? contact.find((c) => c.id === selected.id) ?? null : null;

  async function pickReplyImage(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImgBusy(true);
    setError("");
    try {
      const dataUrl = await compressImage(file, { maxDim: 1000, quality: 0.78, maxChars: 520_000 });
      setReplyImage(dataUrl);
    } catch (err) {
      if (err instanceof ImageError) {
        setError(err.code === "too_large" ? "That photo is too large. Try a smaller one." : "Could not read that image. Try another photo.");
      } else {
        setError("Could not read that image. Try another photo.");
      }
    } finally {
      setImgBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function sendReply(e: FormEvent) {
    e.preventDefault();
    if (!activeThread || (!reply.trim() && !replyImage)) return;
    setBusy(true);
    setError("");
    try {
      const msg = addMessage(activeThread.id, "sylvester", reply, replyImage);
      if (!msg) {
        setError("Reply failed to send.");
        return;
      }
      setReply("");
      setReplyImage(null);
    } catch (err) {
      setError(
        isQuotaError(err)
          ? "Device storage is full. Remove some photos and try again."
          : "Reply failed to send.",
      );
    } finally {
      setBusy(false);
    }
  }

  function remove() {
    if (!selected) return;
    setBusy(true);
    setError("");
    try {
      if (selected.type === "thread") deleteThread(selected.id);
      else deleteContactMessage(selected.id);
      setSelected(null);
      setReply("");
      setReplyImage(null);
    } catch {
      setError("Could not delete the message.");
    } finally {
      setBusy(false);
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
                  setReplyImage(null);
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
              <div className="min-w-0">
                <div className="truncate font-semibold text-white">{activeThread.name}</div>
                <a href={`mailto:${activeThread.email}`} className="text-xs text-gold-300 hover:underline">
                  {activeThread.email}
                </a>
                <div className="mt-1 text-xs text-white/40">Chat thread · {activeThread.topic}</div>
              </div>
              <button type="button" className="chip !text-ember-500" onClick={remove} disabled={busy}>
                Delete
              </button>
            </div>

            <div className="mt-4 max-h-[380px] space-y-3 overflow-y-auto rounded-xl border border-white/10 bg-ink-900/60 p-4">
              {activeThread.messages.length === 0 && <div className="muted">No messages yet.</div>}
              {activeThread.messages.map((m) => (
                <div key={m.id} className={`flex ${m.from === "fan" ? "justify-start" : "justify-end"}`}>
                  <div className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${m.from === "fan" ? "border border-white/10 bg-ink-800 text-white/80" : "bg-gold-500/15 text-white"}`}>
                    <div className="mb-0.5 text-[10px] uppercase tracking-wider text-white/35">
                      {m.from === "fan" ? activeThread.name : "Sylvester"}
                    </div>
                    {m.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={m.image}
                        alt="Photo"
                        loading="lazy"
                        decoding="async"
                        className="mb-1 max-h-56 w-auto max-w-full rounded-lg border border-white/10 object-contain"
                      />
                    )}
                    {m.body && <div className="whitespace-pre-wrap break-words">{m.body}</div>}
                    <div className="mt-1 text-[10px] text-white/25">{fmt(m.createdAt)}</div>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={sendReply} className="mt-4 space-y-3">
              {replyImage && (
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={replyImage} alt="Reply attachment" className="h-20 w-20 rounded-lg border border-white/10 object-cover" />
                  <button
                    type="button"
                    onClick={() => setReplyImage(null)}
                    className="text-xs text-white/50 hover:text-white"
                  >
                    Remove photo
                  </button>
                </div>
              )}
              <textarea
                className="input min-h-[90px] resize-y"
                placeholder="Reply as Sylvester… (add a photo below if you like)"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                maxLength={4000}
              />
              <div className="flex flex-wrap items-center gap-3">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => void pickReplyImage(e)}
                />
                <button
                  type="button"
                  className="btn-ghost !px-3 !py-2 !text-xs"
                  onClick={() => fileRef.current?.click()}
                  disabled={busy || imgBusy}
                >
                  {imgBusy ? "Loading photo…" : "Add photo"}
                </button>
                <button
                  type="submit"
                  className="btn-gold !py-2"
                  disabled={busy || imgBusy || (!reply.trim() && !replyImage)}
                >
                  {busy ? "Sending…" : "Send reply"}
                </button>
              </div>
              {error && <p className="text-xs text-ember-500">{error}</p>}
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
              <button type="button" className="chip !text-ember-500" onClick={remove} disabled={busy}>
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
