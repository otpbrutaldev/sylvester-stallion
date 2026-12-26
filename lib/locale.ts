import { cookies, headers } from "next/headers";
import { dict, isLocale, LOCALE_COOKIE, type Locale } from "./i18n";

export { LOCALE_COOKIE };

export interface LocaleState {
  locale: Locale;
  /** True when no manual choice cookie is set and the locale came from the request. */
  auto: boolean;
}

/**
 * Country → language fallback used when the browser sends no supported
 * Accept-Language tag. Vercel sets `x-vercel-ip-country` on every request.
 */
const COUNTRY_LOCALE: Record<string, Locale> = {
  // Español
  ES: "es", MX: "es", AR: "es", CO: "es", CL: "es", PE: "es", VE: "es", EC: "es",
  GT: "es", CU: "es", BO: "es", DO: "es", HN: "es", PY: "es", SV: "es", NI: "es",
  CR: "es", PA: "es", UY: "es", PR: "es", GQ: "es",
  // Français
  FR: "fr", MC: "fr", SN: "fr", CI: "fr", CM: "fr", ML: "fr", BF: "fr", NE: "fr",
  TG: "fr", BJ: "fr", GA: "fr", CG: "fr", CD: "fr", MG: "fr", HT: "fr", LU: "fr",
  RE: "fr", GP: "fr", MQ: "fr", GF: "fr", NC: "fr", PF: "fr", DJ: "fr", KM: "fr",
  TD: "fr", CF: "fr", VU: "fr", SC: "fr", BI: "fr",
  // Deutsch
  DE: "de", AT: "de", LI: "de",
  // Português
  BR: "pt", PT: "pt", AO: "pt", MZ: "pt", CV: "pt", GW: "pt", ST: "pt", TL: "pt",
  // Italiano
  IT: "it", SM: "it", VA: "it",
  // Nederlands
  NL: "nl", AW: "nl", CW: "nl", SX: "nl", BQ: "nl", SR: "nl",
  // Polski
  PL: "pl",
  // Русский
  RU: "ru", BY: "ru", KZ: "ru", KG: "ru", TJ: "ru", UZ: "ru",
  // Türkçe
  TR: "tr",
  // العربية
  SA: "ar", AE: "ar", EG: "ar", DZ: "ar", MA: "ar", TN: "ar", LY: "ar", IQ: "ar",
  JO: "ar", LB: "ar", SY: "ar", KW: "ar", QA: "ar", BH: "ar", OM: "ar", YE: "ar",
  SD: "ar", PS: "ar", MR: "ar",
  // हिन्दी
  IN: "hi",
  // 中文
  CN: "zh", TW: "zh", HK: "zh", MO: "zh",
  // 日本語
  JP: "ja",
};

/**
 * Timezone → language fallback, used when the country header is missing and
 * the browser language is not one the site speaks.
 */
const TZ_LOCALE: Record<string, Locale> = {
  "Europe/Madrid": "es", "Atlantic/Canary": "es", "Africa/Ceuta": "es",
  "America/Mexico_City": "es", "America/Cancun": "es", "America/Monterrey": "es",
  "America/Tijuana": "es", "America/Mazatlan": "es", "America/Chihuahua": "es",
  "America/Hermosillo": "es", "America/Merida": "es", "America/Bogota": "es",
  "America/Lima": "es", "America/Santiago": "es", "America/Caracas": "es",
  "America/Guayaquil": "es", "America/La_Paz": "es", "America/Asuncion": "es",
  "America/Montevideo": "es", "America/Panama": "es", "America/Costa_Rica": "es",
  "America/Guatemala": "es", "America/El_Salvador": "es", "America/Tegucigalpa": "es",
  "America/Managua": "es", "America/Havana": "es", "America/Santo_Domingo": "es",
  "America/Puerto_Rico": "es",
  "Europe/Paris": "fr", "Africa/Abidjan": "fr", "Africa/Dakar": "fr", "Africa/Douala": "fr",
  "Africa/Kinshasa": "fr", "Indian/Reunion": "fr", "America/Martinique": "fr",
  "America/Guadeloupe": "fr", "America/Cayenne": "fr", "America/Port-au-Prince": "fr",
  "Pacific/Tahiti": "fr", "Pacific/Noumea": "fr",
  "Europe/Berlin": "de", "Europe/Vienna": "de", "Europe/Zurich": "de",
  "Europe/Lisbon": "pt", "Atlantic/Azores": "pt", "America/Sao_Paulo": "pt",
  "America/Bahia": "pt", "America/Fortaleza": "pt", "America/Recife": "pt",
  "America/Manaus": "pt", "America/Belem": "pt", "America/Cuiaba": "pt",
  "America/Porto_Velho": "pt", "America/Boa_Vista": "pt", "America/Rio_Branco": "pt",
  "Africa/Luanda": "pt", "Africa/Maputo": "pt",
  "Europe/Rome": "it",
  "Europe/Amsterdam": "nl", "America/Aruba": "nl", "America/Curacao": "nl",
  "America/Paramaribo": "nl",
  "Europe/Warsaw": "pl",
  "Europe/Moscow": "ru", "Europe/Kaliningrad": "ru", "Europe/Samara": "ru",
  "Europe/Yekaterinburg": "ru", "Europe/Volgograd": "ru", "Europe/Minsk": "ru",
  "Asia/Yekaterinburg": "ru", "Asia/Omsk": "ru", "Asia/Novosibirsk": "ru",
  "Asia/Krasnoyarsk": "ru", "Asia/Irkutsk": "ru", "Asia/Yakutsk": "ru",
  "Asia/Vladivostok": "ru", "Asia/Magadan": "ru", "Asia/Kamchatka": "ru",
  "Asia/Almaty": "ru", "Asia/Tashkent": "ru", "Asia/Bishkek": "ru", "Asia/Dushanbe": "ru",
  "Europe/Istanbul": "tr",
  "Africa/Cairo": "ar", "Asia/Riyadh": "ar", "Asia/Dubai": "ar", "Asia/Kuwait": "ar",
  "Asia/Qatar": "ar", "Asia/Bahrain": "ar", "Asia/Muscat": "ar", "Asia/Aden": "ar",
  "Asia/Baghdad": "ar", "Asia/Amman": "ar", "Asia/Beirut": "ar", "Asia/Damascus": "ar",
  "Asia/Gaza": "ar", "Asia/Hebron": "ar", "Africa/Casablanca": "ar", "Africa/Algiers": "ar",
  "Africa/Tunis": "ar", "Africa/Tripoli": "ar", "Africa/Khartoum": "ar",
  "Asia/Kolkata": "hi", "Asia/Calcutta": "hi",
  "Asia/Shanghai": "zh", "Asia/Chongqing": "zh", "Asia/Harbin": "zh", "Asia/Urumqi": "zh",
  "Asia/Hong_Kong": "zh", "Asia/Macau": "zh", "Asia/Taipei": "zh",
  "Asia/Tokyo": "ja",
};

/**
 * Pick the best supported locale from an Accept-Language header. Ranks by
 * q-value, keeps header order on ties, and maps regional tags to their base
 * language (`es-MX` → `es`, `pt-BR` → `pt`, `zh-TW` → `zh`).
 */
export function localeFromAcceptLanguage(header: string | null | undefined): Locale | null {
  if (!header) return null;
  const ranked = header
    .split(",")
    .map((part, index) => {
      const [rawTag, ...params] = part.trim().split(";");
      let q = 1;
      for (const param of params) {
        const m = /^\s*q\s*=\s*([0-9.]+)\s*$/i.exec(param);
        if (m) {
          const parsed = Number(m[1]);
          q = Number.isFinite(parsed) ? parsed : 0;
        }
      }
      return { tag: rawTag.trim().toLowerCase(), q, index };
    })
    .filter((x) => x.tag && x.tag !== "*" && x.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index);

  for (const { tag } of ranked) {
    const base = tag.split(/[-_]/)[0];
    if (isLocale(base)) return base;
  }
  return null;
}

export function localeFromCountry(country: string | null | undefined): Locale | null {
  if (!country) return null;
  return COUNTRY_LOCALE[country.trim().toUpperCase()] ?? null;
}

export function localeFromTimezone(timezone: string | null | undefined): Locale | null {
  if (!timezone) return null;
  const tz = timezone.trim();
  if (TZ_LOCALE[tz]) return TZ_LOCALE[tz];
  if (tz.startsWith("America/Argentina/")) return "es";
  return null;
}

/** Automatic locale for this request: device language first, then IP location/timezone, else English. */
export function detectLocale(): Locale {
  const h = headers();
  return (
    localeFromAcceptLanguage(h.get("accept-language")) ??
    localeFromCountry(h.get("x-vercel-ip-country")) ??
    localeFromTimezone(h.get("x-vercel-ip-timezone")) ??
    "en"
  );
}

/**
 * The locale for this request plus whether it was chosen automatically.
 * A valid `ss_locale` cookie is an explicit choice and always wins; without
 * one (or when it is cleared) the device language/location decides.
 */
export function getLocaleState(): LocaleState {
  const cookie = cookies().get(LOCALE_COOKIE)?.value;
  if (isLocale(cookie)) return { locale: cookie, auto: false };
  return { locale: detectLocale(), auto: true };
}

export function getLocale(): Locale {
  return getLocaleState().locale;
}

export function getDict() {
  return dict(getLocale());
}
