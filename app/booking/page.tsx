import { Banner } from "@/components/Banner";
import { BookingForm } from "@/components/BookingForm";
import { getContent } from "@/lib/content";
import { money } from "@/lib/site";
import { dict } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export const metadata = { title: "Booking" };
export const dynamic = "force-dynamic";

export default async function BookingPage({
  searchParams,
}: {
  searchParams: { tier?: string };
}) {
  const content = await getContent();
  const locale = getLocale();
  const t = dict(locale);
  const tiers = content.tiers;
  const initial = tiers.some((x) => x.id === searchParams.tier)
    ? (searchParams.tier as string)
    : tiers[0]?.id ?? "standard";

  return (
    <div className="wrap py-10 sm:py-14">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
        <div>
          <div className="chip">{t.booking.chip}</div>
          <h1 className="h1 mt-4">
            {t.booking.title1}
            <br />
            <span className="text-gold-300">{t.booking.title2}</span>
          </h1>
          <p className="muted mt-4 max-w-md">{t.booking.sub}</p>

          <div className="mt-8 space-y-3">
            {tiers.map((meta) => (
              <div key={meta.id} className="card !p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="font-semibold text-white">{meta.label}</div>
                  <div className="text-right">
                    <div className="font-display text-lg font-bold text-gold-300">{money(content.activationFee)}</div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/40">
                      {t.common.activationFee}
                    </div>
                  </div>
                </div>
                <div className="mt-1 text-sm text-white/50">{meta.blurb}</div>
                {meta.perks.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {meta.perks.map((p) => (
                      <span key={p} className="chip !normal-case !tracking-normal !text-white/55">{p}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-8 hidden lg:block">
            <Banner src={content.bannerUrl} />
          </div>
        </div>

        <BookingForm
          tiers={tiers}
          slots={content.slots}
          initialTier={initial}
          activationFee={content.activationFee}
          t={t}
        />
      </div>
    </div>
  );
}
