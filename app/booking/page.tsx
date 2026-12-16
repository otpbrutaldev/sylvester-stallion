import { Banner } from "@/components/Banner";
import { BookingForm } from "@/components/BookingForm";
import { TIER_META, TIERS, type BookingTier } from "@/lib/types";
import { money } from "@/lib/site";

export const metadata = { title: "Booking" };

export default function BookingPage({
  searchParams,
}: {
  searchParams: { tier?: string };
}) {
  const initial: BookingTier = TIERS.includes(searchParams.tier as BookingTier)
    ? (searchParams.tier as BookingTier)
    : "premium";

  return (
    <div className="wrap py-10 sm:py-14">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
        <div>
          <div className="chip">One-on-one</div>
          <h1 className="h1 mt-4">
            Book a slot.<br />
            <span className="text-gold-300">Camera on.</span>
          </h1>
          <p className="muted mt-4 max-w-md">
            Pick a tier, pick a time. The desk confirms within 24 hours and sends the
            call link. Every slot is EST.
          </p>

          <div className="mt-8 space-y-3">
            {TIERS.map((t) => {
              const meta = TIER_META[t];
              return (
                <div key={t} className="card !p-4">
                  <div className="flex items-baseline justify-between">
                    <div className="font-semibold text-white">{meta.label}</div>
                    <div className="font-display text-lg font-bold text-gold-300">{money(meta.price)}</div>
                  </div>
                  <div className="mt-1 text-sm text-white/50">{meta.blurb}</div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 hidden lg:block">
            <Banner />
          </div>
        </div>

        <BookingForm initialTier={initial} />
      </div>
    </div>
  );
}
