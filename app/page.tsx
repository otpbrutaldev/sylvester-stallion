import Link from "next/link";
import { PortraitBanner } from "@/components/Banner";
import { GiftBox } from "@/components/GiftBox";
import { ContactForm } from "@/components/ContactForm";
import { SectionHead, StatCard } from "@/components/ui";
import { getContent } from "@/lib/content";
import { formatDay, formatWhen } from "@/lib/site";
import { giveaways } from "@/lib/store";
import { dict } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [content, draws] = await Promise.all([getContent(), giveaways.list()]);
  const locale = getLocale();
  const t = dict(locale);

  const liveDraws = draws
    .filter((g) => !g.winner && new Date(g.closesAt).getTime() > Date.now())
    .sort((a, b) => a.closesAt.localeCompare(b.closesAt));
  const totalEntries = draws.reduce((n, g) => n + g.entries.length, 0);
  const nextDraw = liveDraws[0];

  return (
    <div className="wrap py-8 sm:py-12">
      {content.announcement && (
        <div className="mb-5 rounded-xl border border-gold-500/30 bg-gold-500/10 px-4 py-3 text-center text-sm text-gold-300">
          {content.announcement}
        </div>
      )}

      <section className="grid items-stretch gap-8 lg:grid-cols-[1.25fr_0.8fr]">
        <div className="animate-rise self-center">
          <div className="chip">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-400 animate-pulseGold" />
            {t.home.chip}
          </div>
          <h1 className="h1 mt-4">
            {content.hero.line1}
            <br />
            <span className="text-gold-300">{content.hero.line2}</span>
            <br />
            {content.hero.line3}
          </h1>
          <p className="muted mt-5 max-w-xl">{content.hero.sub}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/giveaways" className="btn-gold">{t.home.cta}</Link>
            <Link href="/chat" className="btn-ghost">{t.home.ctaSecondary}</Link>
          </div>
        </div>

        <div className="max-lg:max-h-[440px]">
          <PortraitBanner src={content.bannerUrl} note={t.home.bannerNote} />
        </div>
      </section>

      <section className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label={t.home.statDraws} value={String(liveDraws.length)} hint={t.home.statDrawsHint} />
        <StatCard label={t.home.statEntries} value={String(totalEntries)} hint={t.home.statEntriesHint} />
        <StatCard
          label={t.home.statNext}
          value={nextDraw ? formatDay(nextDraw.closesAt, locale) : "—"}
          hint={nextDraw ? nextDraw.title : t.home.statNextHint}
        />
        <StatCard label={t.home.statReply} value={content.replyWindow} hint={t.home.statReplyHint} />
      </section>

      <section className="mt-20">
        <SectionHead kicker={t.home.boxKicker} title={t.home.boxTitle} sub={t.home.boxSub} />
        <GiftBox
          fee={content.activationFee}
          feeLabel={t.common.activationFee}
          note={t.home.boxFeeNote}
          ctaHref="/giveaways"
          ctaLabel={t.home.boxCta}
          chatHref="/chat"
          chatLabel={t.home.boxChat}
        />
      </section>

      <section className="mt-20">
        <SectionHead
          kicker={t.home.drawKicker}
          title={t.home.drawTitle}
          right={<Link href="/giveaways" className="text-sm text-gold-300 hover:underline">{t.home.allDraws}</Link>}
        />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {liveDraws.length === 0 && (
            <div className="card muted md:col-span-2 lg:col-span-3">{t.home.noDraws}</div>
          )}
          {liveDraws.slice(0, 3).map((g) => (
            <div key={g.id} className="card flex flex-col overflow-hidden !p-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {g.image && (
                <img
                  src={g.image}
                  alt={g.prize}
                  loading="lazy"
                  decoding="async"
                  className="h-44 w-full object-cover"
                />
              )}
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">{g.title}</h3>
                    <p className="muted mt-1">{g.prize}</p>
                  </div>
                  <span className="chip shrink-0 !text-gold-300">{g.entries.length} {t.common.entries}</span>
                </div>
                <div className="mt-3 text-[11px] uppercase tracking-wider text-white/35">
                  {t.home.closes} {formatWhen(g.closesAt, locale)}
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Link href="/giveaways" className="btn-gold !px-4 !py-2 !text-xs">{t.common.enter}</Link>
                  <Link href="/chat" className="text-xs text-gold-300 hover:underline">{t.home.askDesk}</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <div>
          <SectionHead
            kicker={t.home.contactKicker}
            title={t.home.contactTitle}
            sub={t.home.contactSub}
          />
          <div className="flex flex-wrap gap-3">
            <Link href="/chat" className="btn-gold">{t.home.openThread}</Link>
            <a href={`mailto:${content.email}`} className="btn-ghost">{t.home.emailDesk}</a>
          </div>
          <p className="mt-6 text-xs text-white/30">
            {t.home.enquiries} <a className="underline hover:text-white/60" href={`mailto:${content.email}`}>{content.email}</a>
          </p>
        </div>
        <ContactForm t={t} />
      </section>
    </div>
  );
}
