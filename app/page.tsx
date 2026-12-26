import Link from "next/link";
import { PortraitBanner } from "@/components/Banner";
import { ContactForm } from "@/components/ContactForm";
import { SectionHead, StatCard } from "@/components/ui";
import { getContent } from "@/lib/content";
import { formatDate, formatWhen, money } from "@/lib/site";
import { giveaways, meetGreets } from "@/lib/store";
import { dict } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [content, events, draws] = await Promise.all([
    getContent(),
    meetGreets.list(),
    giveaways.list(),
  ]);
  const locale = getLocale();
  const t = dict(locale);

  const upcoming = events
    .filter((e) => new Date(`${e.date}T23:59:59Z`).getTime() > Date.now() && e.status !== "declined")
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  const liveDraws = draws
    .filter((g) => !g.winner && new Date(g.closesAt).getTime() > Date.now())
    .sort((a, b) => a.closesAt.localeCompare(b.closesAt))
    .slice(0, 3);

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
            <Link href="/booking" className="btn-gold">{t.home.cta}</Link>
            <Link href="/meet-greet" className="btn-ghost">{t.home.ctaSecondary}</Link>
          </div>
        </div>

        <div className="max-lg:max-h-[440px]">
          <PortraitBanner src={content.bannerUrl} note={t.home.bannerNote} />
        </div>
      </section>

      <section className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label={t.home.statTiers}
          value={String(content.tiers.length)}
          hint={`${t.common.activationFee} ${money(content.activationFee)}`}
        />
        <StatCard label={t.home.statDraws} value={String(liveDraws.length)} hint={t.home.statDrawsHint} />
        <StatCard
          label={t.home.statNext}
          value={upcoming[0] ? upcoming[0].city.split(",")[0] : "TBA"}
          hint={upcoming[0] ? formatDate(upcoming[0].date, locale) : t.home.statNextHint}
        />
        <StatCard label={t.home.statReply} value={content.replyWindow} hint={t.home.statReplyHint} />
      </section>

      <section className="mt-20">
        <SectionHead
          kicker={t.home.tiersKicker}
          title={t.home.tiersTitle}
          sub={t.home.tiersSub}
          right={<Link href="/booking" className="btn-ghost !py-2">{t.home.allTiers}</Link>}
        />
        <div className="grid gap-5 md:grid-cols-3">
          {content.tiers.map((meta, i) => (
            <div key={meta.id} className="card flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-xl font-bold text-white">{meta.label}</h3>
                <div className="text-right">
                  <div className="font-display text-2xl font-bold text-gold-300">
                    {money(content.activationFee)}
                  </div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/40">
                    {t.common.activationFee}
                  </div>
                </div>
              </div>
              <p className="muted mt-2">{meta.blurb}</p>
              <ul className="mt-4 space-y-2 text-sm text-white/65">
                {meta.perks.map((p) => (
                  <li key={p} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold-500" />
                    {p}
                  </li>
                ))}
              </ul>
              <Link
                href={`/booking?tier=${encodeURIComponent(meta.id)}`}
                className={`mt-6 ${i === 1 ? "btn-gold" : "btn-ghost"}`}
              >
                {t.home.bookTier} {meta.label}
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 grid gap-8 lg:grid-cols-2">
        <div>
          <SectionHead
            kicker={t.home.roadKicker}
            title={t.home.roadTitle}
            right={<Link href="/meet-greet" className="text-sm text-gold-300 hover:underline">{t.home.allDates}</Link>}
          />
          <div className="space-y-3">
            {upcoming.length === 0 && (
              <div className="card muted">{t.home.noStops}</div>
            )}
            {upcoming.map((e) => (
              <div key={e.id} className="card flex items-center justify-between gap-4 !p-4">
                <div>
                  <div className="font-semibold text-white">{e.city}</div>
                  <div className="text-xs text-white/45">
                    {formatDate(e.date, locale)} · {e.guests} {t.home.guestsBooked}
                  </div>
                </div>
                <Link href="/meet-greet" className="btn-ghost !px-4 !py-2">{t.common.reserve}</Link>
              </div>
            ))}
          </div>
        </div>

        <div>
          <SectionHead
            kicker={t.home.drawKicker}
            title={t.home.drawTitle}
            right={<Link href="/giveaways" className="text-sm text-gold-300 hover:underline">{t.home.allDraws}</Link>}
          />
          <div className="space-y-3">
            {liveDraws.length === 0 && (
              <div className="card muted">{t.home.noDraws}</div>
            )}
            {liveDraws.map((g) => (
              <div key={g.id} className="card !p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold text-white">{g.title}</div>
                    <div className="text-xs text-white/45">{g.prize}</div>
                  </div>
                  <span className="chip !text-gold-300">{g.entries.length} {t.common.entries}</span>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-wider text-white/35">
                    {t.home.closes} {formatWhen(g.closesAt, locale)}
                  </span>
                  <Link href="/giveaways" className="text-sm text-gold-300 hover:underline">
                    {t.common.enter}
                  </Link>
                </div>
              </div>
            ))}
          </div>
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
