"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { isLocale, LOCALE_COOKIE, LOCALE_META, LOCALES, type Locale } from "@/lib/i18n/meta";

type Selection = Locale | "auto";

function cookieSelection(): Selection {
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${LOCALE_COOKIE}=([^;]*)`));
  const value = match ? decodeURIComponent(match[1]) : "";
  return isLocale(value) ? value : "auto";
}

export function LocaleToggle({
  initial,
  initialAuto,
  label,
  autoLabel,
}: {
  initial: Locale;
  /** True when the server resolved the locale from the device, not a cookie. */
  initialAuto: boolean;
  label: string;
  autoLabel: string;
}) {
  const router = useRouter();
  const serverSelection: Selection = initialAuto ? "auto" : initial;
  const [selection, setSelection] = useState<Selection>(serverSelection);

  // Follow server refreshes and other tabs.
  useEffect(() => {
    setSelection(serverSelection);
  }, [serverSelection]);

  useEffect(() => {
    const sync = () => {
      const stored = cookieSelection();
      const server: Selection = initialAuto ? "auto" : initial;
      setSelection(stored);
      if (stored !== server) router.refresh();
    };
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.removeEventListener("focus", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [initial, initialAuto, router]);

  function pick(next: Selection) {
    if (next === selection) return;
    document.cookie =
      next === "auto"
        ? `${LOCALE_COOKIE}=; path=/; max-age=0; samesite=lax`
        : `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    setSelection(next);
    router.refresh();
  }

  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">{label}</span>
      <select
        value={selection}
        onChange={(e) => pick(e.target.value as Selection)}
        aria-label={label}
        title={label}
        className="max-w-[9.5rem] cursor-pointer appearance-none rounded-lg border border-white/10 bg-ink-900 py-1.5 pe-7 ps-2.5 text-xs font-semibold text-white/80 outline-none transition hover:border-white/25 focus:border-gold-500/60 sm:max-w-none"
      >
        <option value="auto">{autoLabel}</option>
        {LOCALES.map((code) => (
          <option key={code} value={code}>
            {LOCALE_META[code].label}
          </option>
        ))}
      </select>
      <span aria-hidden className="pointer-events-none absolute end-2 text-[9px] text-white/40">
        ▼
      </span>
    </label>
  );
}
