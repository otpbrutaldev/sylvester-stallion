"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LOCALE_COOKIE, type Locale } from "@/lib/i18n";

export function LocaleToggle({ initial }: { initial: Locale }) {
  const router = useRouter();
  const [locale, setLocale] = useState<Locale>(initial);

  // Follow server refreshes (e.g. another tab flipped the cookie).
  useEffect(() => {
    setLocale(initial);
  }, [initial]);

  useEffect(() => {
    const onFocus = () => {
      const match = document.cookie.match(/(?:^|;\s*)ss_locale=(en|es)/);
      const stored = match ? (match[1] as Locale) : null;
      if (stored && stored !== locale) {
        setLocale(stored);
        router.refresh();
      }
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [locale, router]);

  function pick(next: Locale) {
    if (next === locale) return;
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    setLocale(next);
    router.refresh();
  }

  return (
    <div
      className="flex items-center rounded-lg border border-white/10 bg-white/5 p-0.5 text-[11px] font-semibold uppercase tracking-wider"
      role="group"
      aria-label="Language / Idioma"
    >
      {(["en", "es"] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => pick(code)}
          aria-pressed={locale === code}
          aria-label={code === "en" ? "English" : "Español"}
          className={[
            "rounded-md px-2 py-1 transition",
            locale === code ? "bg-gold-500 text-ink-950" : "text-white/55 hover:text-white",
          ].join(" ")}
        >
          {code}
        </button>
      ))}
    </div>
  );
}
