"use client";

import { useEffect, useState } from "react";
import { dict, isLocale, type Locale } from "@/lib/i18n";
import { dirFor } from "@/lib/i18n/meta";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [locale, setLocale] = useState<Locale>("en");

  // The root layout stamps <html lang> from the locale cookie or device headers.
  useEffect(() => {
    const lang = document.documentElement.lang.toLowerCase().split("-")[0];
    if (isLocale(lang)) setLocale(lang);
  }, []);

  useEffect(() => {
    document.documentElement.dir = dirFor(locale);
  }, [locale]);

  useEffect(() => {
    console.error(error);
  }, [error]);

  const t = dict(locale);

  return (
    <div className="wrap grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <h1 className="h2">{t.error.title}</h1>
        <p className="muted mt-2">{t.error.body}</p>
        <button type="button" onClick={reset} className="btn-gold mt-6">
          {t.error.retry}
        </button>
      </div>
    </div>
  );
}
