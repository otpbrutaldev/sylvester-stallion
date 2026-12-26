import { intlLocale, type Locale } from "./i18n/meta";

export const SITE = {
  name: "Sylvester Stallion",
  tagline: "Enter the drop. Win the box.",
  email: "desk@sylvesterstallion.com",
  timezone: "America/New_York",
  socials: {
    x: "https://x.com/",
    instagram: "https://instagram.com/",
    youtube: "https://youtube.com/",
  },
} as const;

export function money(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

function dateLocale(locale: Locale): string {
  return intlLocale(locale);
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

/** Short month + day for tight stat cards. */
export function formatDay(iso: string, locale: Locale = "en"): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(dateLocale(locale), { month: "short", day: "numeric" });
}
