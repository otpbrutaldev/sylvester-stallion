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
    sub: "Giveaways, signed gifts, and a private line to the desk. Every drop is free to enter - no purchase, no middlemen.",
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

function text(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function cleanGifts(value: unknown): GiftItem[] {
  if (!Array.isArray(value)) return [];
  const out: GiftItem[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const g = raw as Partial<GiftItem>;
    if (typeof g.id !== "string" || typeof g.image !== "string" || !g.image) continue;
    out.push({
      id: g.id,
      title: typeof g.title === "string" ? g.title : "Gift",
      image: g.image,
      createdAt: typeof g.createdAt === "string" ? g.createdAt : new Date(0).toISOString(),
    });
  }
  return out;
}

/**
 * Merge a stored (or partially filled) content record with the defaults so a
 * record written before a field existed still renders. Pure and client-safe.
 */
export function normalizeContent(value: unknown): SiteContent {
  const v = (value && typeof value === "object" ? value : {}) as Partial<SiteContent>;
  const hero = (v.hero && typeof v.hero === "object" ? v.hero : {}) as Partial<SiteContent["hero"]>;
  const socials = (v.socials && typeof v.socials === "object" ? v.socials : {}) as Partial<SiteContent["socials"]>;
  const brand = text(v.brand, DEFAULT_CONTENT.brand);
  return {
    brand: brand.trim() ? brand : DEFAULT_CONTENT.brand,
    hero: {
      line1: text(hero.line1, DEFAULT_CONTENT.hero.line1),
      line2: text(hero.line2, DEFAULT_CONTENT.hero.line2),
      line3: text(hero.line3, DEFAULT_CONTENT.hero.line3),
      sub: text(hero.sub, DEFAULT_CONTENT.hero.sub),
    },
    announcement: text(v.announcement, DEFAULT_CONTENT.announcement),
    email: text(v.email, DEFAULT_CONTENT.email),
    socials: {
      x: text(socials.x, DEFAULT_CONTENT.socials.x),
      instagram: text(socials.instagram, DEFAULT_CONTENT.socials.instagram),
      youtube: text(socials.youtube, DEFAULT_CONTENT.socials.youtube),
    },
    replyWindow: text(v.replyWindow, DEFAULT_CONTENT.replyWindow),
    // Migrate the old placeholder path to the real banner photo.
    bannerUrl:
      !v.bannerUrl || v.bannerUrl === "/banner.svg" ? DEFAULT_CONTENT.bannerUrl : String(v.bannerUrl),
    activationFee: normalizeFee(v.activationFee, DEFAULT_CONTENT.activationFee),
    gifts: cleanGifts(v.gifts),
    updatedAt: text(v.updatedAt, DEFAULT_CONTENT.updatedAt),
  };
}
