export type BookingTier = "standard" | "premium" | "vip";

export interface Booking {
  id: string;
  name: string;
  email: string;
  tier: string; // slug from SiteContent.tiers
  date: string; // YYYY-MM-DD
  slot: string; // HH:MM
  notes: string;
  status: "pending" | "confirmed" | "declined";
  createdAt: string;
}

export interface MeetGreet {
  id: string;
  name: string;
  email: string;
  city: string;
  date: string;
  guests: number;
  notes: string;
  status: "pending" | "confirmed" | "declined";
  createdAt: string;
}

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

export const TIER_META: Record<
  BookingTier,
  { label: string; price: number; blurb: string; perks: string[] }
> = {
  standard: {
    label: "Standard",
    price: 149,
    blurb: "15 minutes, one-on-one, camera on.",
    perks: ["15 min video call", "One signed photo", "Question of the day"],
  },
  premium: {
    label: "Premium",
    price: 349,
    blurb: "30 minutes plus a recorded clip for you.",
    perks: [
      "30 min video call",
      "Personal recorded shout-out",
      "Two signed photos",
      "Priority scheduling",
    ],
  },
  vip: {
    label: "VIP",
    price: 899,
    blurb: "60 minutes, backstage pass, dinner slot.",
    perks: [
      "60 min video call",
      "In-person dinner slot",
      "Backstage pass",
      "Merch drop box",
      "Direct line for 30 days",
    ],
  },
};
