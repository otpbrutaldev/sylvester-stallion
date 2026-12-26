import { contentStore } from "./store";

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
  replyWindow: string;
  bannerUrl: string;
  /** Single package activation fee shown on the big gift box. */
  activationFee: number;
  gifts: GiftItem[];
  updatedAt: string;
}

export const DEFAULT_ACTIVATION_FEE = 149;

export const DEFAULT_CONTENT: SiteContent = {
  brand: "Sylvester Stallion",
  hero: {
    line1: "Enter the drop.",
    line2: "Win the box.",
    line3: "Straight from the desk.",
    sub: "Giveaways, signed gifts, and a private line to the desk. Every drop is free to enter — no purchase, no middlemen.",
  },
  announcement: "",
  email: "desk@sylvesterstallion.com",
  socials: {
    x: "https://x.com/",
    instagram: "https://instagram.com/",
    youtube: "https://youtube.com/",
  },
  replyWindow: "< 24h",
  bannerUrl: "/banner.jpg",
  activationFee: DEFAULT_ACTIVATION_FEE,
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
  const stored = await contentStore.get<Partial<SiteContent> | null>(null);
  if (!stored) return DEFAULT_CONTENT;
  // Merge so a content record written before a field existed still renders.
  return {
    brand: stored.brand ?? DEFAULT_CONTENT.brand,
    hero: { ...DEFAULT_CONTENT.hero, ...stored.hero },
    announcement: stored.announcement ?? DEFAULT_CONTENT.announcement,
    email: stored.email ?? DEFAULT_CONTENT.email,
    socials: { ...DEFAULT_CONTENT.socials, ...stored.socials },
    replyWindow: stored.replyWindow ?? DEFAULT_CONTENT.replyWindow,
    // Migrate the old placeholder path to the real banner photo.
    bannerUrl: !stored.bannerUrl || stored.bannerUrl === "/banner.svg" ? DEFAULT_CONTENT.bannerUrl : stored.bannerUrl,
    activationFee: normalizeFee(stored.activationFee, DEFAULT_CONTENT.activationFee),
    gifts: Array.isArray(stored.gifts) ? stored.gifts : [],
    updatedAt: stored.updatedAt ?? DEFAULT_CONTENT.updatedAt,
  };
}

export async function saveContent(next: SiteContent): Promise<SiteContent> {
  const clean: SiteContent = {
    ...next,
    updatedAt: new Date().toISOString(),
    activationFee: normalizeFee(next.activationFee, DEFAULT_CONTENT.activationFee),
    gifts: Array.isArray(next.gifts) ? next.gifts : [],
  };
  await contentStore.set(clean);
  return clean;
}
