"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { ChatMessage, ChatThread } from "@/lib/types";
import type { Dict } from "@/lib/i18n";

type Fields = Record<string, string>;
const KEY = "ss_thread";

export function ChatClient({ t }: { t: Dict }) {
  const [thread, setThread] = useState<ChatThread | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("");
  const [body, setBody] = useState("");
  const [fields, setFields] = useState<Fields>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);

  const load = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/chat?thread=${encodeURIComponent(id)}`, { cache: "no-store" });
      if (!res.ok) {
        localStorage.removeItem(KEY);
        setReady(true);
        return;
      }
      const json = (await res.json()) as { thread: ChatThread; messages: ChatMessage[] };
      setThread(json.thread);
      setMessages(json.messages);
    } catch {
      setError(t.chat.loadFail);
    } finally {
      setReady(true);
    }
  }, [t]);

  useEffect(() => {
    const id = localStorage.getItem(KEY);
    if (id) void load(id);
    else setReady(true);
  }, [load]);

  useEffect(() => {
    const id = thread?.id;
    if (!id) return;
    const timer = setInterval(() => void load(id), 8000);
    return () => clearInterval(timer);
  }, [thread?.id, load]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function openThread(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setFields({});
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, topic }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFields(json.fields ?? {});
        setError(t.booking.checkFields);
        return;
      }
      localStorage.setItem(KEY, json.thread.id);
      setThread(json.thread);
      await load(json.thread.id);
    } catch {
      setError(t.booking.network);
    } finally {
      setBusy(false);
    }
  }

  async function send(e: FormEvent) {
    e.preventDefault();
    if (!thread || body.trim().length === 0) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/chat", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ threadId: thread.id, body }),
      });
      if (!res.ok) {
        setError(t.chat.sendFail);
        return;
      }
      setBody("");
      await load(thread.id);
    } catch {
      setError(t.booking.network);
    } finally {
      setBusy(false);
    }
  }

  function leave() {
    localStorage.removeItem(KEY);
    setThread(null);
    setMessages([]);
    setReady(true);
  }

  if (!ready) {
    return <div className="card muted">{t.chat.loading}</div>;
  }

  if (!thread) {
    return (
      <form onSubmit={openThread} className="card space-y-5">
        <div>
          <h2 className="h2">{t.chat.openTitle}</h2>
          <p className="muted mt-1">{t.chat.openSub}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="c-name">{t.common.name}</label>
            <input id="c-name" className="input" value={name} onChange={(e) => setName(e.target.value)} required />
            {fields.name && <p className="err">{fields.name}</p>}
          </div>
          <div>
            <label className="label" htmlFor="c-email">{t.common.email}</label>
            <input id="c-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
            {fields.email && <p className="err">{fields.email}</p>}
          </div>
        </div>
        <div>
          <label className="label" htmlFor="c-topic">{t.chat.topic}</label>
          <textarea id="c-topic" className="input min-h-[100px] resize-y" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder={t.chat.topicPlaceholder} maxLength={300} required />
          {fields.topic && <p className="err">{fields.topic}</p>}
        </div>
        {error && <p className="rounded-lg border border-ember-500/40 bg-ember-500/10 px-4 py-3 text-sm text-ember-500">{error}</p>}
        <button type="submit" className="btn-gold w-full" disabled={busy}>
          {busy ? t.chat.opening : t.chat.open}
        </button>
      </form>
    );
  }

  return (
    <div className="card flex flex-col !p-0">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div>
          <div className="text-sm font-semibold text-white">{thread.topic}</div>
          <div className="text-[11px] text-white/35">
            {thread.id} · {thread.name}
          </div>
        </div>
        <button type="button" onClick={leave} className="text-xs text-white/40 hover:text-white">
          {t.chat.leave}
        </button>
      </div>

      <div className="flex h-[420px] flex-col gap-3 overflow-y-auto px-5 py-5">
        {messages.length === 0 && <div className="muted">{t.chat.noMessages}</div>}
        {messages.map((m) => {
          const mine = m.from === "fan";
          return (
            <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div
                className={[
                  "max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                  mine
                    ? "bg-gold-500/15 text-white"
                    : "border border-white/10 bg-ink-900 text-white/85",
                ].join(" ")}
              >
                {!mine && <div className="mb-1 text-[10px] uppercase tracking-wider text-gold-300">Sylvester</div>}
                <div className="whitespace-pre-wrap break-words">{m.body}</div>
                <div className="mt-1 text-[10px] text-white/25">
                  {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottom} />
      </div>

      <form onSubmit={send} className="flex gap-2 border-t border-white/10 p-4">
        <input
          className="input"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={t.chat.placeholder}
          maxLength={4000}
        />
        <button type="submit" className="btn-gold shrink-0" disabled={busy || body.trim().length === 0}>
          {t.common.send}
        </button>
      </form>
      {error && <p className="px-5 pb-3 text-xs text-ember-500">{error}</p>}
    </div>
  );
}
