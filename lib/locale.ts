import { cookies } from "next/headers";
import { dict, isLocale, LOCALE_COOKIE, type Locale } from "./i18n";

export { LOCALE_COOKIE };

/** Server-side locale read. Defaults to English on a cold browser. */
export function getLocale(): Locale {
  const value = cookies().get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : "en";
}

export function getDict() {
  return dict(getLocale());
}
