"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import type { Dict } from "@/lib/i18n";
import {
  addMessage,
  isQuotaError,
  openThread,
  useHydrated,
  useMessagesMap,
  useThreads,
} from "@/lib/deviceStore";
import { compressImage, ImageError } from "@/lib/image";
import type { ChatMessage } from "@/lib/types";

type Fields = Record<string, string>;
const KEY = "ss_thread";
const EMPTY: ChatMessage[] = [];

export function ChatClient({ t }: { t: Dict }) {
  const threads = useThreads();
  const messagesMap = useMessagesMap();
  const hydrated = useHydrated();

  const [threadId, setThreadId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("");
  const [body, setBody] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [imgBusy, setImgBusy] = useState(false);
  const [fields, setFields] = useState<Fields>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [zoom, setZoom] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const bottom = useRef<HTMLDivElement>(null);

  const thread = threadId ? threads.find((x) => x.id === threadId) ?? null : null;
  const messages = thread ? messagesMap[thread.id] ?? EMPTY : EMPTY;

  useEffect(() => {
    try {
      setThreadId(localStorage.getItem(KEY));
    } catch {
      // Storage blocked: start fresh.
    }
    setReady(true);
  }, []);

  // If the desk deleted this thread, forget the stale pointer on this device.
  // Wait for hydration so the first pass cannot mistake the empty server
  // snapshot for "thread missing" and drop a returning visitor's pointer.
  useEffect(() => {
    if (!hydrated || !ready || !threadId) return;
    if (!threads.some((x) => x.id === threadId)) {
      try {
        localStorage.removeItem(KEY);
      } catch {
        // ignore
      }
      setThreadId(null);
    }
  }, [hydrated, ready, threadId, threads]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  function imageError(err: unknown): string {
    if (err instanceof ImageError) {
      return err.code === "too_large" ? t.chat.imageTooBig : t.chat.imageFail;
    }
    return isQuotaError(err) ? t.chat.storageFull : t.chat.imageFail;
  }

  async function pickImage(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImgBusy(true);
    setError("");
    try {
      const dataUrl = await compressImage(file, { maxDim: 1000, quality: 0.78, maxChars: 520_000 });
      setImage(dataUrl);
    } catch (err) {
      setError(imageError(err));
    } finally {
      setImgBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function open(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setFields({});
    try {
      const res = openThread({ name, email, topic });
      if (!res.ok) {
        setFields(res.fields);
        setError(t.common.checkFields);
        return;
      }
      try {
        localStorage.setItem(KEY, res.thread.id);
      } catch {
        // Storage blocked: the thread still lives in the in-memory cache for this tab.
      }
      setThreadId(res.thread.id);
    } catch (err) {
      setError(isQuotaError(err) ? t.chat.storageFull : t.common.network);
    } finally {
      setBusy(false);
    }
  }

  function send(e: FormEvent) {
    e.preventDefault();
    if (!thread) return;
    if (!body.trim() && !image) return;
    setBusy(true);
    setError("");
    try {
      const msg = addMessage(thread.id, "fan", body, image);
      if (!msg) {
        setError(t.chat.sendFail);
        return;
      }
      setBody("");
      setImage(null);
    } catch (err) {
      setError(isQuotaError(err) ? t.chat.storageFull : t.chat.sendFail);
    } finally {
      setBusy(false);
    }
  }

  function leave() {
    try {
      localStorage.removeItem(KEY);
    } catch {
      // ignore
    }
    setThreadId(null);
    setBody("");
    setImage(null);
    setError("");
    setReady(true);
  }

  if (!ready) {
    return <div className="card muted">{t.chat.loading}</div>;
  }

  if (!thread) {
    return (
      <form onSubmit={open} className="card space-y-5">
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
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-white">{thread.topic}</div>
          <div className="truncate text-[11px] text-white/35">
            {thread.id} · {thread.name}
          </div>
        </div>
        <button type="button" onClick={leave} className="ms-3 shrink-0 text-xs text-white/40 hover:text-white">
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
                {m.image && (
                  <button
                    type="button"
                    onClick={() => setZoom(m.image ?? null)}
                    className="mb-1 block cursor-zoom-in overflow-hidden rounded-lg border border-white/10"
                    aria-label={t.chat.photo}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={m.image}
                      alt={t.chat.photo}
                      loading="lazy"
                      decoding="async"
                      className="max-h-56 w-auto max-w-full object-contain"
                    />
                  </button>
                )}
                {m.body && <div className="whitespace-pre-wrap break-words">{m.body}</div>}
                <div className="mt-1 text-[10px] text-white/25">
                  {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottom} />
      </div>

      <form onSubmit={send} className="border-t border-white/10 p-4">
        {image && (
          <div className="mb-3 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt={t.chat.photo} className="h-20 w-20 rounded-lg border border-white/10 object-cover" />
            <button
              type="button"
              onClick={() => setImage(null)}
              className="text-xs text-white/50 hover:text-white"
            >
              {t.chat.removePhoto}
            </button>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={(e) => void pickImage(e)}
          />
          <button
            type="button"
            className="btn-ghost shrink-0 !px-3"
            onClick={() => fileRef.current?.click()}
            disabled={busy || imgBusy}
            aria-label={t.chat.attach}
            title={t.chat.attach}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
              <circle cx="9" cy="10" r="1.6" />
              <path strokeLinecap="round" strokeLinejoin="round" d="m5 17 4.2-4 3.1 2.8L15.5 12l3.5 4" />
            </svg>
          </button>
          <input
            className="input min-w-0 flex-1"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={t.chat.placeholder}
            maxLength={4000}
          />
          <button type="submit" className="btn-gold shrink-0" disabled={busy || imgBusy || (!body.trim() && !image)}>
            {t.common.send}
          </button>
        </div>
      </form>
      {error && <p className="px-5 pb-3 text-xs text-ember-500">{error}</p>}

      {zoom && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setZoom(null)}
          className="fixed inset-0 z-[70] grid cursor-zoom-out place-items-center bg-black/85 p-4"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={zoom} alt={t.chat.photo} className="max-h-[90vh] max-w-full rounded-xl object-contain" />
        </div>
      )}
    </div>
  );
}
