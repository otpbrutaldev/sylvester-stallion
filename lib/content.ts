import { contentStore } from "./store";
import { TIER_META } from "./types";

export interface TierContent {
  id: string;
  label: string;
  price: number;
  blurb: string;
  perks: string[];
}

export interface GiftItem {
  id: string;
  title: string;
  image: string; // data URL
  createdAt: string;
}

export interface SiteContent {
  brand: string;
  hero: { line1: string; line2: string; line3: string; sub: string };
  announcement: string;
  email: string;
  socials: { x: string; instagram: string; youtube: string };
  tiers: TierContent[];
  cities: string[];
  slots: string[];
  capacity: number;
  replyWindow: string;
  bannerUrl: string;
  /** Single package activation fee shown everywhere instead of per-tier prices. */
  activationFee: number;
  gifts: GiftItem[];
  updatedAt: string;
}

export const DEFAULT_CONTENT: SiteContent = {
  brand: "Sylvester Stallion",
  hero: {
    line1: "Book the bench.",
    line2: "Meet the man.",
    line3: "Win the drop.",
    sub: "One-on-one calls, in-person meet & greets, private chat threads, and a monthly giveaway. Pick a lane and the desk handles the rest.",
  },
  announcement: "",
  email: "bookings@sylvesterstallion.com",
  socials: {
    x: "https://x.com/",
    instagram: "https://instagram.com/",
    youtube: "https://youtube.com/",
  },
  tiers: (["standard", "premium", "vip"] as const).map((id) => ({
    id,
    label: TIER_META[id].label,
    price: TIER_META[id].price,
    blurb: TIER_META[id].blurb,
    perks: [...TIER_META[id].perks],
  })),
  cities: [
    "New York, NY",
    "Los Angeles, CA",
    "Chicago, IL",
    "Miami, FL",
    "Austin, TX",
    "London, UK",
    "Berlin, DE",
    "Tokyo, JP",
  ],
  slots: ["10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00", "18:00"],
  capacity: 40,
  replyWindow: "< 24h",
  bannerUrl: "/banner.jpg",
  activationFee: TIER_META.standard.price,
  gifts: [],
  updatedAt: new Date(0).toISOString(),
};

/** Keep the fee a sane whole-dollar amount (0 is allowed for "free activation"). */
export function normalizeFee(value: unknown, fallback: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(1_000_000, Math.round(n)));
}

/** Read the live site content, falling back to defaults on a cold store. */
export async function getContent(): Promise<SiteContent> {
  const stored = await contentStore.get<SiteContent | null>(null);
  if (!stored) return DEFAULT_CONTENT;
  // Merge so a content record written before a field existed still renders.
  return {
    ...DEFAULT_CONTENT,
    ...stored,
    // Migrate the old placeholder path to the real banner photo.
    bannerUrl: !stored.bannerUrl || stored.bannerUrl === "/banner.svg" ? DEFAULT_CONTENT.bannerUrl : stored.bannerUrl,
    activationFee: normalizeFee(stored.activationFee, DEFAULT_CONTENT.activationFee),
    hero: { ...DEFAULT_CONTENT.hero, ...stored.hero },
    socials: { ...DEFAULT_CONTENT.socials, ...stored.socials },
    tiers: Array.isArray(stored.tiers) && stored.tiers.length > 0 ? stored.tiers : DEFAULT_CONTENT.tiers,
    cities: Array.isArray(stored.cities) && stored.cities.length > 0 ? stored.cities : DEFAULT_CONTENT.cities,
    slots: Array.isArray(stored.slots) && stored.slots.length > 0 ? stored.slots : DEFAULT_CONTENT.slots,
    gifts: Array.isArray(stored.gifts) ? stored.gifts : [],
  };
}

export async function saveContent(next: SiteContent): Promise<SiteContent> {
  const clean: SiteContent = {
    ...next,
    updatedAt: new Date().toISOString(),
    activationFee: normalizeFee(next.activationFee, DEFAULT_CONTENT.activationFee),
    tiers: next.tiers
      .filter((t) => t.label.trim().length > 0)
      .map((t) => ({
        ...t,
        id: t.id || slug(t.label),
        price: Number.isFinite(t.price) ? Math.max(0, Math.round(t.price)) : 0,
        perks: t.perks.filter((p) => p.trim().length > 0),
      })),
    cities: next.cities.filter((c) => c.trim().length > 0),
    slots: next.slots.filter((s) => /^([01]\d|2[0-3]):([0-5]\d)$/.test(s)),
  };
  await contentStore.set(clean);
  return clean;
}

export function slug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
}
