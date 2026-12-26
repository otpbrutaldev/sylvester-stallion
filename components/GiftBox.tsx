import Link from "next/link";
import { money } from "@/lib/site";

/** Large centrepiece gift box with the admin-editable activation fee printed on it. */
export function GiftBox({
  fee,
  feeLabel,
  note,
  ctaHref,
  ctaLabel,
  chatHref,
  chatLabel,
}: {
  fee: number;
  feeLabel: string;
  note: string;
  ctaHref: string;
  ctaLabel: string;
  chatHref: string;
  chatLabel: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-gold-500/25 bg-gradient-to-b from-ink-800/80 via-ink-900/80 to-ink-950/90 px-5 pb-8 pt-6 shadow-bench sm:px-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(200,162,74,0.2),transparent_62%)]" />

      <div className="relative mx-auto w-full max-w-[540px]">
        <div className="relative aspect-[5/4] w-full">
          <svg
            viewBox="0 0 520 400"
            className="absolute inset-0 h-full w-full drop-shadow-[0_26px_36px_rgba(0,0,0,0.55)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="gb-body" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#e8cf8a" />
                <stop offset="45%" stopColor="#c8a24a" />
                <stop offset="100%" stopColor="#8a6a24" />
              </linearGradient>
              <linearGradient id="gb-lid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f0dba0" />
                <stop offset="100%" stopColor="#c8a24a" />
              </linearGradient>
              <linearGradient id="gb-ribbon" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#12141c" />
                <stop offset="50%" stopColor="#2b3040" />
                <stop offset="100%" stopColor="#12141c" />
              </linearGradient>
              <linearGradient id="gb-bow" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f0dba0" />
                <stop offset="100%" stopColor="#c8a24a" />
              </linearGradient>
            </defs>

            {/* floor shadow */}
            <ellipse cx="260" cy="370" rx="190" ry="17" fill="#000" opacity="0.45" />

            {/* box body */}
            <rect x="128" y="186" width="264" height="178" rx="18" fill="url(#gb-body)" stroke="rgba(240,219,160,0.55)" strokeWidth="2" />
            <polygon points="152,196 198,196 160,354 132,354" fill="#fff" opacity="0.12" />
            <rect x="236" y="186" width="48" height="178" fill="url(#gb-ribbon)" />
            <rect x="236" y="186" width="48" height="178" fill="none" stroke="rgba(232,207,138,0.4)" strokeWidth="1.5" />
            <rect x="128" y="188" width="264" height="12" fill="#000" opacity="0.18" />

            {/* lid */}
            <rect x="104" y="136" width="312" height="58" rx="16" fill="url(#gb-lid)" stroke="rgba(255,244,210,0.6)" strokeWidth="2" />
            <rect x="236" y="136" width="48" height="58" fill="url(#gb-ribbon)" />
            <rect x="236" y="136" width="48" height="58" fill="none" stroke="rgba(232,207,138,0.4)" strokeWidth="1.5" />

            {/* bow */}
            <path d="M258 120 C 198 36, 146 66, 186 112 C 206 134, 238 132, 258 124 Z" fill="url(#gb-bow)" stroke="rgba(255,244,210,0.55)" strokeWidth="1.5" />
            <path d="M262 120 C 322 36, 374 66, 334 112 C 314 134, 282 132, 262 124 Z" fill="url(#gb-bow)" stroke="rgba(255,244,210,0.55)" strokeWidth="1.5" />
            <path d="M250 132 L 222 164 L 240 164 L 257 138 Z" fill="#c8a24a" />
            <path d="M270 132 L 298 164 L 280 164 L 263 138 Z" fill="#c8a24a" />
            <circle cx="260" cy="124" r="17" fill="#f0dba0" stroke="#c8a24a" strokeWidth="2" />

            {/* sparkle */}
            <circle cx="132" cy="96" r="4" fill="#e8cf8a" opacity="0.85" />
            <circle cx="392" cy="84" r="3" fill="#e8cf8a" opacity="0.7" />
            <circle cx="408" cy="128" r="2.5" fill="#e8cf8a" opacity="0.55" />
          </svg>

          {/* fee tag printed on the box */}
          <div className="absolute left-1/2 top-[65%] z-10 w-[62%] max-w-[300px] -translate-x-1/2 -translate-y-1/2 -rotate-2 rounded-2xl border border-gold-400/60 bg-ink-950/95 px-4 py-3 text-center shadow-bench sm:px-6 sm:py-4">
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-300/80 sm:text-[11px]">
              {feeLabel}
            </div>
            <div className="mt-0.5 font-display text-4xl font-bold leading-none text-gold-300 sm:text-5xl">
              {money(fee)}
            </div>
          </div>
        </div>

        <p className="mx-auto mt-1 max-w-md text-center text-xs leading-relaxed text-white/45">{note}</p>

        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link href={ctaHref} className="btn-gold">{ctaLabel}</Link>
          <Link href={chatHref} className="btn-ghost">{chatLabel}</Link>
        </div>
      </div>
    </div>
  );
}
