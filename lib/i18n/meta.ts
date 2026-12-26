export type Locale =
  | "en"
  | "es"
  | "fr"
  | "de"
  | "pt"
  | "it"
  | "nl"
  | "pl"
  | "ru"
  | "tr"
  | "ar"
  | "hi"
  | "zh"
  | "ja";

/** Every locale the site can render, in the order shown in the language picker. */
export const LOCALES: Locale[] = [
  "en",
  "es",
  "fr",
  "de",
  "pt",
  "it",
  "nl",
  "pl",
  "ru",
  "tr",
  "ar",
  "hi",
  "zh",
  "ja",
];

/** Cookie name shared by the server reader and the client picker. */
export const LOCALE_COOKIE = "ss_locale";

/** Native language name, Intl locale used for dates, and writing direction. */
export const LOCALE_META: Record<Locale, { label: string; dateLocale: string; dir: "ltr" | "rtl" }> = {
  en: { label: "English", dateLocale: "en-US", dir: "ltr" },
  es: { label: "Español", dateLocale: "es-ES", dir: "ltr" },
  fr: { label: "Français", dateLocale: "fr-FR", dir: "ltr" },
  de: { label: "Deutsch", dateLocale: "de-DE", dir: "ltr" },
  pt: { label: "Português", dateLocale: "pt-BR", dir: "ltr" },
  it: { label: "Italiano", dateLocale: "it-IT", dir: "ltr" },
  nl: { label: "Nederlands", dateLocale: "nl-NL", dir: "ltr" },
  pl: { label: "Polski", dateLocale: "pl-PL", dir: "ltr" },
  ru: { label: "Русский", dateLocale: "ru-RU", dir: "ltr" },
  tr: { label: "Türkçe", dateLocale: "tr-TR", dir: "ltr" },
  ar: { label: "العربية", dateLocale: "ar", dir: "rtl" },
  hi: { label: "हिन्दी", dateLocale: "hi-IN", dir: "ltr" },
  zh: { label: "中文", dateLocale: "zh-CN", dir: "ltr" },
  ja: { label: "日本語", dateLocale: "ja-JP", dir: "ltr" },
};

export function isLocale(value: string | undefined | null): value is Locale {
  return typeof value === "string" && (LOCALES as string[]).includes(value);
}

export function intlLocale(locale: Locale): string {
  return LOCALE_META[locale]?.dateLocale ?? "en-US";
}

export function dirFor(locale: Locale): "ltr" | "rtl" {
  return LOCALE_META[locale]?.dir ?? "ltr";
}
