"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Floating shortcut to the private chat, available on every public page. */
export function ChatFab({ label }: { label: string }) {
  const pathname = usePathname();
  if (
    pathname.startsWith("/chat") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/offline")
  ) {
    return null;
  }

  return (
    <Link
      href="/chat"
      aria-label={label}
      className="fixed bottom-5 end-5 z-40 inline-flex items-center gap-2 rounded-full border border-gold-400/60 bg-ink-950/90 px-4 py-3 text-sm font-semibold text-gold-300 shadow-bench backdrop-blur transition hover:border-gold-400 hover:bg-gold-500 hover:text-ink-950"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 3.5V16H6.5A2.5 2.5 0 0 1 4 13.5v-7Z"
        />
        <path strokeLinecap="round" d="M8.5 8.5h7M8.5 11.5h4.5" />
      </svg>
      <span>{label}</span>
    </Link>
  );
}
