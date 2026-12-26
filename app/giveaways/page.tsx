import Link from "next/link";
import { GiveawayList, type PublicGiveaway } from "@/components/GiveawayList";
import { giveaways } from "@/lib/store";
import { dict } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export const metadata = { title: "Giveaways" };
export const dynamic = "force-dynamic";

export default async function GiveawaysPage() {
  const all = await giveaways.list();
  const locale = getLocale();
  const t = dict(locale);

  const items: PublicGiveaway[] = all
    .map((g) => ({
      id: g.id,
      title: g.title,
      prize: g.prize,
      image: g.image,
      closesAt: g.closesAt,
      entries: g.entries.length,
      winner: g.winner,
      closed: Boolean(g.winner) || new Date(g.closesAt).getTime() < Date.now(),
    }))
    .sort((a, b) => Number(a.closed) - Number(b.closed) || a.closesAt.localeCompare(b.closesAt));

  return (
    <div className="wrap py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <div className="chip">{t.giveaways.chip}</div>
          <h1 className="h1 mt-4">
            {t.giveaways.title1}
            <br />
            <span className="text-gold-300">{t.giveaways.title2}</span>
          </h1>
          <p className="muted mt-4">{t.giveaways.sub}</p>
        </div>
        <Link href="/chat" className="btn-ghost">{t.home.openThread}</Link>
      </div>

      <div className="mt-10">
        <GiveawayList items={items} t={t} locale={locale} />
      </div>

      <div className="mt-10 grid gap-3 sm:grid-cols-3">
        <div className="card !p-4">
          <div className="label">{t.giveaways.entry}</div>
          <p className="text-sm text-white/60">{t.giveaways.entryBody}</p>
        </div>
        <div className="card !p-4">
          <div className="label">{t.giveaways.winnerCard}</div>
          <p className="text-sm text-white/60">{t.giveaways.winnerBody}</p>
        </div>
        <div className="card !p-4">
          <div className="label">{t.giveaways.claim}</div>
          <p className="text-sm text-white/60">{t.giveaways.claimBody}</p>
        </div>
      </div>
    </div>
  );
}
