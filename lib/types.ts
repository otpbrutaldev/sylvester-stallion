export interface ChatThread {
  id: string;
  name: string;
  email: string;
  topic: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  from: "fan" | "sylvester";
  body: string;
  /** Optional photo attached to the message, stored as a compressed data URL. */
  image?: string | null;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  createdAt: string;
}

export interface GiveawayEntry {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface Giveaway {
  id: string;
  title: string;
  prize: string;
  image: string | null; // data URL uploaded from the desk
  closesAt: string; // ISO
  entries: GiveawayEntry[];
  winner: string | null;
  createdAt: string;
}

export interface ApiError {
  error: string;
  fields?: Record<string, string>;
}
