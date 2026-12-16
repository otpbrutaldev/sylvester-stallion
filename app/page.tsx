import Link from "next/link";
import { Banner } from "@/components/Banner";
import { SectionHead, StatCard } from "@/components/ui";
import { TIER_META, TIERS } from "@/lib/types";
import { formatDate, formatWhen, money, SITE } from "@/lib/site";
import { giveaways, meetGreets } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [events, draws] = await Promise.all([meetGreets.list(), giveaways.list()]);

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
      <Banner priority />

      <section className="mt-10 grid items-end gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="animate-rise">
          <div className="chip">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-400 animate-pulseGold" />
            Booking desk open
          </div>
          <h1 className="h1 mt-4">
            Book the bench.
            <br />
            <span className="text-gold-300">Meet the man.</span>
            <br />
            Win the drop.
          </h1>
          <p className="muted mt-5 max-w-xl">
            One-on-one calls, in-person meet &amp; greets, private chat threads, and
            a monthly giveaway. Pick a lane and the desk handles the rest.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/booking" className="btn-gold">Book a one-on-one</Link>
            <Link href="/meet-greet" className="btn-ghost">See meet &amp; greet dates</Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <StatCard label="Tiers" value={String(TIERS.length)} hint="Standard to VIP" />
          <StatCard label="Live draws" value={String(liveDraws.length)} hint="Open right now" />
          <StatCard
            label="Next stop"
            value={upcoming[0] ? upcoming[0].city.split(",")[0] : "TBA"}
            hint={upcoming[0] ? formatDate(upcoming[0].date) : "Dates drop monthly"}
          />
          <StatCard label="Reply time" value="< 24h" hint="Mon–Fri, EST" />
        </div>
      </section>

      <section className="mt-20">
        <SectionHead
          kicker="One-on-one"
          title="Pick your tier"
          sub="Camera on, no handlers, no scripts. Every call is direct."
          right={<Link href="/booking" className="btn-ghost !py-2">All tiers</Link>}
        />
        <div className="grid gap-5 md:grid-cols-3">
          {TIERS.map((t) => {
            const meta = TIER_META[t];
            return (
              <div key={t} className="card flex flex-col">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-display text-xl font-bold text-white">{meta.label}</h3>
                  <span className="font-display text-2xl font-bold text-gold-300">
                    {money(meta.price)}
                  </span>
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
                  href={`/booking?tier=${t}`}
                  className={`mt-6 ${t === "premium" ? "btn-gold" : "btn-ghost"}`}
                >
                  Book {meta.label}
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-20 grid gap-8 lg:grid-cols-2">
        <div>
          <SectionHead
            kicker="On the road"
            title="Meet & greet"
            right={<Link href="/meet-greet" className="text-sm text-gold-300 hover:underline">All dates</Link>}
          />
          <div className="space-y-3">
            {upcoming.length === 0 && (
              <div className="card muted">No dates on the board yet. Check back monthly.</div>
            )}
            {upcoming.map((e) => (
              <div key={e.id} className="card flex items-center justify-between gap-4 !p-4">
                <div>
                  <div className="font-semibold text-white">{e.city}</div>
                  <div className="text-xs text-white/45">
                    {formatDate(e.date)} · {e.guests} guests booked
                  </div>
                </div>
                <Link href="/meet-greet" className="btn-ghost !px-4 !py-2">Reserve</Link>
              </div>
            ))}
          </div>
        </div>

        <div>
          <SectionHead
            kicker="Free to enter"
            title="Giveaways"
            right={<Link href="/giveaways" className="text-sm text-gold-300 hover:underline">All draws</Link>}
          />
          <div className="space-y-3">
            {liveDraws.length === 0 && (
              <div className="card muted">No open draws. The next one lands soon.</div>
            )}
            {liveDraws.map((g) => (
              <div key={g.id} className="card !p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold text-white">{g.title}</div>
                    <div className="text-xs text-white/45">{g.prize}</div>
                  </div>
                  <span className="chip !text-gold-300">{g.entries.length} in</span>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-wider text-white/35">
                    Closes {formatWhen(g.closesAt)}
                  </span>
                  <Link href="/giveaways" className="text-sm text-gold-300 hover:underline">
                    Enter
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-20">
        <div className="card flex flex-col items-start justify-between gap-6 !p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="h2">Got something specific?</h2>
            <p className="muted mt-2 max-w-lg">
              Open a private thread. Straight to the desk, no queue, no public feed.
            </p>
          </div>
          <Link href="/chat" className="btn-gold shrink-0">Open a thread</Link>
        </div>
        <p className="mt-6 text-xs text-white/30">
          Booking enquiries: <a className="underline hover:text-white/60" href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </p>
      </section>
    </div>
  );
}
