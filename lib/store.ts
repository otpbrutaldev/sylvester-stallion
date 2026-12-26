import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type {
  ChatMessage,
  ChatThread,
  ContactMessage,
  Giveaway,
} from "./types";

/**
 * Storage adapter (server side; optional HTTP API routes only).
 *
 * Two backends, one interface:
 *   - Upstash Redis REST  -> set KV_REST_API_URL + KV_REST_API_TOKEN (optional)
 *   - in-memory Map + disk file -> default, no API key required
 *
 * The public website keeps its data in the browser's device store
 * (lib/deviceStore.ts). This server store backs the optional REST API and is
 * durable without any keys: every write is mirrored to `.data/store.json`
 * (falling back to the OS temp dir when the project folder is read-only, as on
 * Vercel), and loaded back on boot, so messages are not lost on a restart.
 *
 * Read-modify-write on a list is not atomic against concurrent lambdas. For a
 * small giveaway site that is acceptable; if volume grows, move the mutation
 * to a Lua script or a real database.
 */

const KV_URL = process.env.KV_REST_API_URL;
const KV_TOKEN = process.env.KV_REST_API_TOKEN;
const PREFIX = "ss:";
const useKv = Boolean(KV_URL && KV_TOKEN);

const STORE_FILE = process.env.SS_STORE_FILE || path.join(process.cwd(), ".data", "store.json");
const FALLBACK_FILE = path.join(os.tmpdir(), "ss-memory-store.json");

// Pin the fallback to globalThis so every route bundle in one Node process
// (next dev compiles routes separately) shares the same in-memory data.
const globalStore = globalThis as typeof globalThis & { __ssMemoryStore?: Map<string, string> };
const memory = (globalStore.__ssMemoryStore ??= new Map<string, string>());

function readStoreFile(file: string): Record<string, string> | null {
  try {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    return parsed as Record<string, string>;
  } catch {
    return null;
  }
}

function persistMemory(): void {
  try {
    const payload = JSON.stringify(Object.fromEntries(memory.entries()));
    for (const file of [STORE_FILE, FALLBACK_FILE]) {
      try {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        const tmp = `${file}.tmp`;
        fs.writeFileSync(tmp, payload, "utf8");
        fs.renameSync(tmp, file);
        return;
      } catch {
        // Read-only project dir (serverless) -> try the temp-dir fallback next.
      }
    }
  } catch {
    // Persistence is best-effort; the in-memory copy still answers requests.
  }
}

if (!useKv && memory.size === 0) {
  const loaded = readStoreFile(STORE_FILE) ?? readStoreFile(FALLBACK_FILE);
  if (loaded) {
    for (const [k, v] of Object.entries(memorySafe(loaded))) memory.set(k, v);
  }
}

function memorySafe(obj: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj)) if (typeof v === "string") out[k] = v;
  return out;
}

async function kvGet<T>(key: string): Promise<T | null> {
  if (!useKv) {
    const raw = memory.get(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : null;
  }
  const res = await fetch(`${KV_URL}/get/${encodeURIComponent(PREFIX + key)}`, {
    headers: { Authorization: `Bearer ${KV_TOKEN}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`kv get failed: ${res.status}`);
  const json = (await res.json()) as { result: string | null };
  if (json.result === null) return null;
  return JSON.parse(json.result) as T;
}

async function kvSet<T>(key: string, value: T): Promise<void> {
  const raw = JSON.stringify(value);
  if (!useKv) {
    memory.set(PREFIX + key, raw);
    persistMemory();
    return;
  }
  const res = await fetch(`${KV_URL}/set/${encodeURIComponent(PREFIX + key)}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${KV_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: raw,
  });
  if (!res.ok) throw new Error(`kv set failed: ${res.status}`);
}

async function push<T>(key: string, item: T): Promise<T[]> {
  const current = (await kvGet<T[]>(key)) ?? [];
  const next = [...current, item];
  await kvSet(key, next);
  return next;
}

async function replace<T>(key: string, items: T[]): Promise<void> {
  await kvSet(key, items);
}

export function newId(prefix: string): string {
  const rand = globalThis.crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  return `${prefix}_${rand}`;
}

/* ----------------------------------- chat ----------------------------------- */

export const chat = {
  threads: () => kvGet<ChatThread[]>("threads").then((x) => x ?? []),
  createThread: (t: ChatThread) => push("threads", t),
  findThread: async (id: string) => {
    const all = (await kvGet<ChatThread[]>("threads")) ?? [];
    return all.find((t) => t.id === id) ?? null;
  },
  messages: (threadId: string) =>
    kvGet<ChatMessage[]>(`messages:${threadId}`).then((x) => x ?? []),
  addMessage: (m: ChatMessage) => push(`messages:${m.threadId}`, m),
  removeThread: async (id: string) => {
    const all = (await kvGet<ChatThread[]>("threads")) ?? [];
    await replace(
      "threads",
      all.filter((t) => t.id !== id),
    );
    await kvSet(`messages:${id}`, []);
  },
};

/* --------------------------------- contact ---------------------------------- */

export const contact = {
  list: () => kvGet<ContactMessage[]>("contact").then((x) => x ?? []),
  create: (m: ContactMessage) => push("contact", m),
  remove: async (id: string) => {
    const all = (await kvGet<ContactMessage[]>("contact")) ?? [];
    await replace(
      "contact",
      all.filter((m) => m.id !== id),
    );
  },
};

/* --------------------------------- giveaways -------------------------------- */

export const giveaways = {
  list: () => kvGet<Giveaway[]>("giveaways").then((x) => x ?? []),
  create: (g: Giveaway) => push("giveaways", g),
  find: async (id: string) => {
    const all = (await kvGet<Giveaway[]>("giveaways")) ?? [];
    return all.find((g) => g.id === id) ?? null;
  },
  update: async (id: string, patch: Partial<Giveaway>) => {
    const all = (await kvGet<Giveaway[]>("giveaways")) ?? [];
    const next = all.map((g) => (g.id === id ? { ...g, ...patch } : g));
    await replace("giveaways", next);
    return next.find((g) => g.id === id) ?? null;
  },
  remove: async (id: string) => {
    const all = (await kvGet<Giveaway[]>("giveaways")) ?? [];
    await replace(
      "giveaways",
      all.filter((g) => g.id !== id),
    );
  },
  enter: async (id: string, entry: { id: string; name: string; email: string; createdAt: string }) => {
    const all = (await kvGet<Giveaway[]>("giveaways")) ?? [];
    const target = all.find((g) => g.id === id);
    if (!target) return { ok: false as const, reason: "not_found" as const };
    if (target.winner) return { ok: false as const, reason: "closed" as const };
    if (new Date(target.closesAt).getTime() < Date.now())
      return { ok: false as const, reason: "closed" as const };
    if (target.entries.some((e) => e.email.toLowerCase() === entry.email.toLowerCase()))
      return { ok: false as const, reason: "duplicate" as const };
    target.entries.push(entry);
    await replace("giveaways", all);
    return { ok: true as const, giveaway: target };
  },
  draw: async (id: string) => {
    const all = (await kvGet<Giveaway[]>("giveaways")) ?? [];
    const target = all.find((g) => g.id === id);
    if (!target) return null;
    if (target.entries.length === 0) return target;
    const pick = target.entries[Math.floor(Math.random() * target.entries.length)];
    target.winner = pick.email;
    await replace("giveaways", all);
    return target;
  },
};

/* ---------------------------------- content --------------------------------- */

export const contentStore = {
  get: <T>(fallback: T) => kvGet<T>("content").then((x) => x ?? fallback),
  set: <T>(value: T) => kvSet("content", value),
};

/* --------------------------------- sessions --------------------------------- */

export const sessions = {
  all: () => kvGet<Record<string, number>>("sessions").then((x) => x ?? {}),
  put: async (token: string, expiresAt: number) => {
    const all = (await kvGet<Record<string, number>>("sessions")) ?? {};
    // Drop expired tokens on every write so the map cannot grow forever.
    const now = Date.now();
    for (const [k, v] of Object.entries(all)) if (v < now) delete all[k];
    all[token] = expiresAt;
    await kvSet("sessions", all);
  },
  check: async (token: string) => {
    const all = (await kvGet<Record<string, number>>("sessions")) ?? {};
    const exp = all[token];
    return typeof exp === "number" && exp > Date.now();
  },
  drop: async (token: string) => {
    const all = (await kvGet<Record<string, number>>("sessions")) ?? {};
    delete all[token];
    await kvSet("sessions", all);
  },
};

export const storeBackend = useKv ? "upstash" : "memory";
