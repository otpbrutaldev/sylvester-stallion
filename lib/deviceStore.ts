"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { DEFAULT_CONTENT, normalizeContent, type SiteContent } from "./content";
import type { ChatMessage, ChatThread, ContactMessage, Giveaway } from "./types";

/**
 * Device store.
 *
 * Everything the site shows and collects - content edits, gifts, giveaways and
 * entries, contact messages, chat threads, chat photos, and the admin session -
 * lives in this browser's localStorage. No server, no database, no API key.
 *
 * Images are compressed in the browser before they land here (see lib/image.ts)
 * so a device can hold plenty of them before hitting the storage quota. Writes
 * throw when the quota is full; callers surface a friendly "storage is full"
 * message and the previous state stays untouched.
 *
 * Cross-tab sync: a `storage` listener refreshes each slice when another tab on
 * the same device writes to it, and subscribers re-render immediately.
 */

export interface AdminSession {
  user: string;
  since: string;
}

const KEYS = {
  content: "ss_v2_content",
  giveaways: "ss_v2_giveaways",
  threads: "ss_v2_threads",
  messages: "ss_v2_messages",
  contact: "ss_v2_contact",
  admin: "ss_v2_admin",
  entered: "ss_v2_entered",
} as const;

interface Slice<T> {
  fallback: T;
  get: () => T;
  set: (next: T) => void;
  subscribe: (fn: () => void) => () => void;
}

function createSlice<T>(key: string, fallback: T, parse: (raw: unknown) => T): Slice<T> {
  let loaded = false;
  let current: T = fallback;
  const listeners = new Set<() => void>();

  function read(): T {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw == null) return fallback;
      return parse(JSON.parse(raw) as unknown);
    } catch {
      return fallback;
    }
  }

  function onStorage(e: StorageEvent) {
    if (e.key !== key && e.key !== null) return;
    current = read();
    loaded = true;
    emit();
  }

  function emit() {
    for (const fn of Array.from(listeners)) fn();
  }

  function get(): T {
    if (typeof window === "undefined") return fallback;
    if (!loaded) {
      current = read();
      loaded = true;
    }
    return current;
  }

  function set(next: T) {
    if (typeof window === "undefined") return;
    // Throws on quota exceeded / blocked storage; state is only updated on success.
    window.localStorage.setItem(key, JSON.stringify(next));
    current = next;
    loaded = true;
    emit();
  }

  function subscribe(fn: () => void) {
    listeners.add(fn);
    if (typeof window !== "undefined" && listeners.size === 1) {
      window.addEventListener("storage", onStorage);
    }
    return () => {
      listeners.delete(fn);
      if (typeof window !== "undefined" && listeners.size === 0) {
        window.removeEventListener("storage", onStorage);
      }
    };
  }

  return { fallback, get, set, subscribe };
}

/* ------------------------------ slice parsers ------------------------------ */

const EMPTY_GIVEAWAYS: Giveaway[] = [];
const EMPTY_THREADS: ChatThread[] = [];
const EMPTY_CONTACT: ContactMessage[] = [];
const EMPTY_MESSAGES: Record<string, ChatMessage[]> = {};
const EMPTY_ENTERED: Record<string, true> = {};

function isDataImage(v: unknown): v is string {
  return typeof v === "string" && v.startsWith("data:image/");
}

function parseGiveaways(raw: unknown): Giveaway[] {
  if (!Array.isArray(raw)) return EMPTY_GIVEAWAYS;
  const out: Giveaway[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const g = item as Partial<Giveaway>;
    if (typeof g.id !== "string" || typeof g.title !== "string" || typeof g.prize !== "string") continue;
    const entries = Array.isArray(g.entries)
      ? g.entries
          .filter((e): e is Giveaway["entries"][number] => Boolean(e) && typeof e === "object")
          .map((e) => ({
            id: typeof e.id === "string" ? e.id : newId("en"),
            name: typeof e.name === "string" ? e.name : "",
            email: typeof e.email === "string" ? e.email : "",
            createdAt: typeof e.createdAt === "string" ? e.createdAt : new Date(0).toISOString(),
          }))
      : [];
    out.push({
      id: g.id,
      title: g.title,
      prize: g.prize,
      image: isDataImage(g.image) ? g.image : null,
      closesAt: typeof g.closesAt === "string" ? g.closesAt : new Date(0).toISOString(),
      entries,
      winner: typeof g.winner === "string" ? g.winner : null,
      createdAt: typeof g.createdAt === "string" ? g.createdAt : new Date(0).toISOString(),
    });
  }
  return out;
}

function parseThreads(raw: unknown): ChatThread[] {
  if (!Array.isArray(raw)) return EMPTY_THREADS;
  const out: ChatThread[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const t = item as Partial<ChatThread>;
    if (typeof t.id !== "string" || typeof t.name !== "string") continue;
    out.push({
      id: t.id,
      name: t.name,
      email: typeof t.email === "string" ? t.email : "",
      topic: typeof t.topic === "string" ? t.topic : "",
      createdAt: typeof t.createdAt === "string" ? t.createdAt : new Date(0).toISOString(),
    });
  }
  return out;
}

function parseMessages(raw: unknown): Record<string, ChatMessage[]> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return EMPTY_MESSAGES;
  const out: Record<string, ChatMessage[]> = {};
  for (const [threadId, list] of Object.entries(raw as Record<string, unknown>)) {
    if (!Array.isArray(list)) continue;
    out[threadId] = list
      .filter((m): m is Partial<ChatMessage> => Boolean(m) && typeof m === "object")
      .map((m) => ({
        id: typeof m.id === "string" ? m.id : newId("ms"),
        threadId,
        from: m.from === "sylvester" ? ("sylvester" as const) : ("fan" as const),
        body: typeof m.body === "string" ? m.body : "",
        image: isDataImage(m.image) ? m.image : null,
        createdAt: typeof m.createdAt === "string" ? m.createdAt : new Date(0).toISOString(),
      }));
  }
  return out;
}

function parseContact(raw: unknown): ContactMessage[] {
  if (!Array.isArray(raw)) return EMPTY_CONTACT;
  const out: ContactMessage[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const c = item as Partial<ContactMessage>;
    if (typeof c.id !== "string") continue;
    out.push({
      id: c.id,
      name: typeof c.name === "string" ? c.name : "",
      email: typeof c.email === "string" ? c.email : "",
      subject: typeof c.subject === "string" ? c.subject : "",
      body: typeof c.body === "string" ? c.body : "",
      createdAt: typeof c.createdAt === "string" ? c.createdAt : new Date(0).toISOString(),
    });
  }
  return out;
}

function parseAdmin(raw: unknown): AdminSession | null {
  if (!raw || typeof raw !== "object") return null;
  const s = raw as Partial<AdminSession>;
  if (typeof s.user !== "string" || !s.user) return null;
  return { user: s.user, since: typeof s.since === "string" ? s.since : new Date(0).toISOString() };
}

function parseEntered(raw: unknown): Record<string, true> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return EMPTY_ENTERED;
  const out: Record<string, true> = {};
  for (const [id, v] of Object.entries(raw as Record<string, unknown>)) {
    if (v) out[id] = true;
  }
  return out;
}

/* --------------------------------- slices ---------------------------------- */

const contentSlice = createSlice<SiteContent>(KEYS.content, DEFAULT_CONTENT, (raw) =>
  normalizeContent(raw),
);
const giveawaysSlice = createSlice<Giveaway[]>(KEYS.giveaways, EMPTY_GIVEAWAYS, parseGiveaways);
const threadsSlice = createSlice<ChatThread[]>(KEYS.threads, EMPTY_THREADS, parseThreads);
const messagesSlice = createSlice<Record<string, ChatMessage[]>>(
  KEYS.messages,
  EMPTY_MESSAGES,
  parseMessages,
);
const contactSlice = createSlice<ContactMessage[]>(KEYS.contact, EMPTY_CONTACT, parseContact);
const adminSlice = createSlice<AdminSession | null>(KEYS.admin, null, parseAdmin);
const enteredSlice = createSlice<Record<string, true>>(KEYS.entered, EMPTY_ENTERED, parseEntered);

function useSlice<T>(slice: Slice<T>): T {
  return useSyncExternalStore(slice.subscribe, slice.get, () => slice.fallback);
}

export function useContent(): SiteContent {
  return useSlice(contentSlice);
}
export function useGiveaways(): Giveaway[] {
  return useSlice(giveawaysSlice);
}
export function useThreads(): ChatThread[] {
  return useSlice(threadsSlice);
}
export function useMessagesMap(): Record<string, ChatMessage[]> {
  return useSlice(messagesSlice);
}
export function useContactMessages(): ContactMessage[] {
  return useSlice(contactSlice);
}
export function useAdminSession(): AdminSession | null {
  return useSlice(adminSlice);
}
export function useEntered(): Record<string, true> {
  return useSlice(enteredSlice);
}

/**
 * False during SSR and the hydration render, true afterwards. Gate effects that
 * act on device data (for example pruning a stale thread pointer) on this so
 * they never run against the empty server snapshot.
 */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}

/* --------------------------------- helpers --------------------------------- */

export function newId(prefix: string): string {
  let rand: string;
  try {
    rand = crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  } catch {
    rand = Math.random().toString(36).slice(2, 10).padEnd(12, "0").slice(0, 12);
  }
  return `${prefix}_${rand}`;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function clean(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function isQuotaError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  return (
    err.name === "QuotaExceededError" ||
    err.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
    /quota/i.test(err.message)
  );
}

/* --------------------------------- content --------------------------------- */

export function saveContent(next: SiteContent): SiteContent {
  const cleanContent = normalizeContent({ ...next, updatedAt: new Date().toISOString() });
  contentSlice.set(cleanContent);
  return cleanContent;
}

/* -------------------------------- giveaways -------------------------------- */

export function createGiveaway(input: {
  title: string;
  prize: string;
  closesAt: string;
  image?: string | null;
}): { ok: true; giveaway: Giveaway } | { ok: false; fields: Record<string, string> } {
  const title = clean(input.title, 160);
  const prize = clean(input.prize, 240);
  const closes = new Date(input.closesAt);
  const fields: Record<string, string> = {};
  if (title.length < 3) fields.title = "Title required.";
  if (prize.length < 3) fields.prize = "Prize required.";
  if (Number.isNaN(closes.getTime())) fields.closesAt = "Valid date required.";
  if (Object.keys(fields).length > 0) return { ok: false, fields };

  const giveaway: Giveaway = {
    id: newId("gw"),
    title,
    prize,
    image: isDataImage(input.image) ? input.image : null,
    closesAt: closes.toISOString(),
    entries: [],
    winner: null,
    createdAt: new Date().toISOString(),
  };
  giveawaysSlice.set([...giveawaysSlice.get(), giveaway]);
  return { ok: true, giveaway };
}

export type EnterResult =
  | { ok: true; entries: number }
  | { ok: false; error: "validation"; fields: Record<string, string> }
  | { ok: false; error: "duplicate" | "closed" | "not_found" };

export function enterGiveaway(id: string, input: { name: string; email: string }): EnterResult {
  const name = clean(input.name, 120);
  const email = clean(input.email, 200).toLowerCase();
  const fields: Record<string, string> = {};
  if (name.length < 2) fields.name = "Enter your name.";
  if (!EMAIL.test(email)) fields.email = "Enter a valid email.";
  if (Object.keys(fields).length > 0) return { ok: false, error: "validation", fields };

  const all = giveawaysSlice.get();
  const target = all.find((g) => g.id === id);
  if (!target) return { ok: false, error: "not_found" };
  if (target.winner || new Date(target.closesAt).getTime() < Date.now()) {
    return { ok: false, error: "closed" };
  }
  if (target.entries.some((e) => e.email.toLowerCase() === email)) {
    return { ok: false, error: "duplicate" };
  }
  giveawaysSlice.set(
    all.map((g) =>
      g.id === id
        ? {
            ...g,
            entries: [
              ...g.entries,
              { id: newId("en"), name, email, createdAt: new Date().toISOString() },
            ],
          }
        : g,
    ),
  );
  return { ok: true, entries: target.entries.length + 1 };
}

export function markEntered(id: string): void {
  try {
    enteredSlice.set({ ...enteredSlice.get(), [id]: true });
  } catch {
    // Non-critical: the entry itself is already saved.
  }
}

export function drawGiveaway(id: string): { ok: boolean; winner?: string; error?: string } {
  const all = giveawaysSlice.get();
  const target = all.find((g) => g.id === id);
  if (!target) return { ok: false, error: "not_found" };
  if (target.entries.length === 0) return { ok: false, error: "no_entries" };
  const pick = target.entries[Math.floor(Math.random() * target.entries.length)];
  giveawaysSlice.set(all.map((g) => (g.id === id ? { ...g, winner: pick.email } : g)));
  return { ok: true, winner: pick.email };
}

export function deleteGiveaway(id: string): void {
  giveawaysSlice.set(giveawaysSlice.get().filter((g) => g.id !== id));
}

/* ----------------------------------- chat ---------------------------------- */

export function openThread(input: {
  name: string;
  email: string;
  topic: string;
}): { ok: true; thread: ChatThread } | { ok: false; fields: Record<string, string> } {
  const name = clean(input.name, 120);
  const email = clean(input.email, 200).toLowerCase();
  const topic = clean(input.topic, 300);
  const fields: Record<string, string> = {};
  if (name.length < 2) fields.name = "Enter your name.";
  if (!EMAIL.test(email)) fields.email = "Enter a valid email.";
  if (topic.length < 4) fields.topic = "Give the thread a topic.";
  if (Object.keys(fields).length > 0) return { ok: false, fields };

  const now = new Date().toISOString();
  const thread: ChatThread = { id: newId("th"), name, email, topic, createdAt: now };
  const opening: ChatMessage = {
    id: newId("ms"),
    threadId: thread.id,
    from: "fan",
    body: topic,
    image: null,
    createdAt: now,
  };
  threadsSlice.set([...threadsSlice.get(), thread]);
  messagesSlice.set({ ...messagesSlice.get(), [thread.id]: [opening] });
  return { ok: true, thread };
}

export function addMessage(
  threadId: string,
  from: "fan" | "sylvester",
  body: string,
  image?: string | null,
): ChatMessage | null {
  const text = clean(body, 4000);
  const img = isDataImage(image) ? image : null;
  if (!text && !img) return null;
  if (!threadsSlice.get().some((t) => t.id === threadId)) return null;

  const message: ChatMessage = {
    id: newId("ms"),
    threadId,
    from,
    body: text,
    image: img,
    createdAt: new Date().toISOString(),
  };
  const map = messagesSlice.get();
  messagesSlice.set({ ...map, [threadId]: [...(map[threadId] ?? []), message] });
  return message;
}

export function deleteThread(id: string): void {
  threadsSlice.set(threadsSlice.get().filter((t) => t.id !== id));
  const map = messagesSlice.get();
  if (id in map) {
    const next = { ...map };
    delete next[id];
    messagesSlice.set(next);
  }
}

/* --------------------------------- contact --------------------------------- */

export function addContactMessage(input: {
  name: string;
  email: string;
  subject: string;
  body: string;
}): { ok: true } | { ok: false; fields: Record<string, string> } {
  const name = clean(input.name, 120);
  const email = clean(input.email, 200).toLowerCase();
  const subject = clean(input.subject, 160);
  const body = clean(input.body, 4000);
  const fields: Record<string, string> = {};
  if (name.length < 2) fields.name = "Enter your name.";
  if (!EMAIL.test(email)) fields.email = "Enter a valid email.";
  if (subject.length < 3) fields.subject = "Add a subject.";
  if (body.length < 5) fields.body = "Write a message.";
  if (Object.keys(fields).length > 0) return { ok: false, fields };

  contactSlice.set([
    ...contactSlice.get(),
    { id: newId("ct"), name, email, subject, body, createdAt: new Date().toISOString() },
  ]);
  return { ok: true };
}

export function deleteContactMessage(id: string): void {
  contactSlice.set(contactSlice.get().filter((m) => m.id !== id));
}

/* ---------------------------------- admin ---------------------------------- */

export function setAdminSession(user: string): void {
  adminSlice.set({ user: user.toLowerCase(), since: new Date().toISOString() });
}

export function clearAdminSession(): void {
  adminSlice.set(null);
}
