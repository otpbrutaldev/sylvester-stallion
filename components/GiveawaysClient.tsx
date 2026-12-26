"use client";

import Link from "next/link";
import { GiveawayList, type PublicGiveaway } from "@/components/GiveawayList";
import { SectionHead } from "@/components/ui";
import { GiftsPanel, GiveawaysAdmin } from "@/components/admin/GiveawayAdmin";
import { useAdminSession, useContent, useGiveaways } from "@/lib/deviceStore";
import type { Dict, Locale } from "@/lib/i18n";

export function GiveawaysClient({ t, locale }: { t: Dict; locale: Locale }) {
  const all = useGiveaways();
  const content = useContent();
  const admin = useAdminSession();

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

      {admin && (
        <details className="card mt-8 overflow-hidden !p-0" dir="ltr" lang="en">
          <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 px-5 py-4 hover:bg-white/[0.03]">
            <span className="chip !text-gold-300">Admin</span>
            <span className="text-sm font-semibold text-white">Upload gift images &amp; manage giveaways</span>
            <span className="ms-auto text-xs text-white/35">Open / close</span>
          </summary>
          <div className="space-y-8 border-t border-white/10 p-5 text-left">
            <GiftsPanel />
            <GiveawaysAdmin />
          </div>
        </details>
      )}

      <div className="mt-10">
        <GiveawayList items={items} t={t} locale={locale} />
      </div>

      {content.gifts.length > 0 && (
        <section className="mt-16">
          <SectionHead kicker={t.nav.giveaways} title={t.giveaways.gallery} />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {content.gifts.map((g) => (
              <figure key={g.id} className="card overflow-hidden !p-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={g.image}
                  alt={g.title}
                  loading="lazy"
                  decoding="async"
                  className="aspect-square w-full object-cover"
                />
                <figcaption className="truncate px-3 py-2 text-xs text-white/60">{g.title}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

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
