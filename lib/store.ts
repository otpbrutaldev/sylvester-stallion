import type {
  Booking,
  ChatMessage,
  ChatThread,
  ContactMessage,
  Giveaway,
  MeetGreet,
} from "./types";

/**
 * Storage adapter.
 *
 * Two backends, one interface:
 *   - Upstash Redis REST  -> set KV_REST_API_URL + KV_REST_API_TOKEN
 *   - in-memory Map       -> fallback, used for previews and local dev
 *
 * The in-memory store lives on the module instance, so it survives across
 * requests on a warm lambda but NOT across cold starts or redeploys. Fine for
 * a demo, not for real bookings. Point it at Upstash before launch.
 *
 * Read-modify-write on a list is not atomic against concurrent lambdas. For a
 * one-man booking page that is acceptable; if volume grows, move the mutation
 * to a Lua script or a real database.
 */

const KV_URL = process.env.KV_REST_API_URL;
const KV_TOKEN = process.env.KV_REST_API_TOKEN;
const PREFIX = "ss:";
const useKv = Boolean(KV_URL && KV_TOKEN);

const memory = new Map<string, string>();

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

/* ---------------------------------- bookings --------------------------------- */

export const bookings = {
  list: () => kvGet<Booking[]>("bookings").then((x) => x ?? []),
  create: (b: Booking) => push("bookings", b),
  update: async (id: string, patch: Partial<Booking>) => {
    const all = (await kvGet<Booking[]>("bookings")) ?? [];
    const next = all.map((b) => (b.id === id ? { ...b, ...patch } : b));
    await replace("bookings", next);
    return next.find((b) => b.id === id) ?? null;
  },
  remove: async (id: string) => {
    const all = (await kvGet<Booking[]>("bookings")) ?? [];
    await replace(
      "bookings",
      all.filter((b) => b.id !== id),
    );
  },
};

/* --------------------------------- meet-greet -------------------------------- */

export const meetGreets = {
  list: () => kvGet<MeetGreet[]>("meetgreets").then((x) => x ?? []),
  create: (m: MeetGreet) => push("meetgreets", m),
  update: async (id: string, patch: Partial<MeetGreet>) => {
    const all = (await kvGet<MeetGreet[]>("meetgreets")) ?? [];
    const next = all.map((m) => (m.id === id ? { ...m, ...patch } : m));
    await replace("meetgreets", next);
    return next.find((m) => m.id === id) ?? null;
  },
  remove: async (id: string) => {
    const all = (await kvGet<MeetGreet[]>("meetgreets")) ?? [];
    await replace(
      "meetgreets",
      all.filter((m) => m.id !== id),
    );
  },
};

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
