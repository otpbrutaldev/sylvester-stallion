import { TIER_META, type BookingTier } from "./types";
import type { Locale } from "./i18n";

export const SITE = {
  name: "Sylvester Stallion",
  tagline: "Book the bench. Meet the man. Win the drop.",
  email: "bookings@sylvesterstallion.com",
  timezone: "America/New_York",
  socials: {
    x: "https://x.com/",
    instagram: "https://instagram.com/",
    youtube: "https://youtube.com/",
  },
} as const;

export const SLOTS = [
  "10:00",
  "11:00",
  "12:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
] as const;

export const CITIES = [
  "New York, NY",
  "Los Angeles, CA",
  "Chicago, IL",
  "Miami, FL",
  "Austin, TX",
  "London, UK",
  "Berlin, DE",
  "Tokyo, JP",
] as const;

export function money(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export function tierPrice(t: BookingTier): string {
  return money(TIER_META[t].price);
}

function dateLocale(locale: Locale): string {
  return locale === "es" ? "es-ES" : "en-US";
}

export function formatDate(iso: string, locale: Locale = "en"): string {
  const d = new Date(iso.length <= 10 ? `${iso}T12:00:00Z` : iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(dateLocale(locale), {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatWhen(iso: string, locale: Locale = "en"): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(dateLocale(locale), {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function nextSlotFromNow(): string {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}
