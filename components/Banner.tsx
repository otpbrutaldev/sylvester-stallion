export function Banner({ src = "/banner.svg", priority = false }: { src?: string; priority?: boolean }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 shadow-bench">
      {/* Plain img: local SVG or an uploaded/remote image, the optimizer adds nothing here. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt="Sylvester Stallion — bookings, meet & greet, private chat, giveaways"
        width={1600}
        height={520}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className="h-auto w-full"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/60 via-transparent to-transparent" />
    </div>
  );
}
