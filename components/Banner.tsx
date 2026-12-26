/** Wide-ish banner frame for sidebars. Crops a portrait to the face band. */
export function Banner({ src = "/banner.jpg" }: { src?: string }) {
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 shadow-bench">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt="Sylvester Stallion"
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover object-[center_18%]"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-transparent" />
    </div>
  );
}

/** Portrait hero panel used on the dashboard. */
export function PortraitBanner({
  src = "/banner.jpg",
  note = "Giveaways open · EST",
}: {
  src?: string;
  note?: string;
}) {
  return (
    <div className="relative h-full min-h-[380px] overflow-hidden rounded-2xl border border-white/10 shadow-bench">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt="Sylvester Stallion"
        loading="eager"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-top"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-6">
        <div className="font-display text-2xl font-bold leading-tight text-white drop-shadow">
          Sylvester Stallion
        </div>
        <div className="mt-1 text-[11px] uppercase tracking-[0.22em] text-gold-300">
          {note}
        </div>
      </div>
    </div>
  );
}
