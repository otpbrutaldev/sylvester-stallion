"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LocaleToggle } from "./LocaleToggle";
import type { Dict, Locale } from "@/lib/i18n";

export function Nav({ locale, auto, t }: { locale: Locale; auto: boolean; t: Dict }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/", label: t.nav.dashboard },
    { href: "/giveaways", label: t.nav.giveaways },
    { href: "/chat", label: t.nav.chat },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-950/80 backdrop-blur-xl">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link href="/" className="group flex items-center gap-3" onClick={() => setOpen(false)}>
          <span className="grid h-9 w-9 place-items-center rounded-lg border border-gold-500/40 bg-ink-900 font-display text-sm font-bold text-gold-500">
            SS
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-[15px] font-bold tracking-wide text-white">
              SYLVESTER STALLION
            </span>
            <span className="mt-0.5 text-[10px] uppercase tracking-[0.22em] text-white/35">
              The Bench
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => {
            const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={[
                  "rounded-lg px-3.5 py-2 text-sm transition",
                  active
                    ? "bg-white/5 text-gold-300"
                    : "text-white/60 hover:bg-white/5 hover:text-white",
                ].join(" ")}
              >
                {l.label}
              </Link>
            );
          })}
          <LocaleToggle initial={locale} initialAuto={auto} label={t.nav.language} autoLabel={t.nav.auto} />
          <Link href="/giveaways" className="btn-gold ms-2 !px-4 !py-2">
            {t.nav.enter}
          </Link>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <LocaleToggle initial={locale} initialAuto={auto} label={t.nav.language} autoLabel={t.nav.auto} />
          <button
            type="button"
            aria-label={t.nav.menu}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-lg border border-white/15 text-white"
          >
            <span className="sr-only">{t.nav.menu}</span>
            <div className="space-y-1.5">
              <span className={`block h-0.5 w-5 bg-current transition ${open ? "translate-y-2 rotate-45" : ""}`} />
              <span className={`block h-0.5 w-5 bg-current transition ${open ? "opacity-0" : ""}`} />
              <span className={`block h-0.5 w-5 bg-current transition ${open ? "-translate-y-2 -rotate-45" : ""}`} />
            </div>
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-white/10 bg-ink-950 md:hidden">
          <nav className="wrap flex flex-col gap-1 py-3">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-sm text-white/75 hover:bg-white/5 hover:text-white"
              >
                {l.label}
              </Link>
            ))}
            <Link href="/giveaways" onClick={() => setOpen(false)} className="btn-gold mt-2">
              {t.nav.enter}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
