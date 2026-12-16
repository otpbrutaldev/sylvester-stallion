import { MeetGreetForm } from "@/components/MeetGreetForm";
import { getContent } from "@/lib/content";
import { meetGreets } from "@/lib/store";
import { formatDate } from "@/lib/site";
import { dict } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export const metadata = { title: "Meet & Greet" };
export const dynamic = "force-dynamic";

export default async function MeetGreetPage() {
  const [content, all] = await Promise.all([getContent(), meetGreets.list()]);
  const locale = getLocale();
  const t = dict(locale);

  const grouped = new Map<string, { city: string; date: string; seats: number }>();
  for (const m of all) {
    if (m.status === "declined") continue;
    const key = `${m.city}|${m.date}`;
    const cur = grouped.get(key) ?? { city: m.city, date: m.date, seats: 0 };
    cur.seats += m.guests;
    grouped.set(key, cur);
  }
  const stops = [...grouped.values()]
    .filter((s) => new Date(`${s.date}T23:59:59Z`).getTime() > Date.now())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 6);

  return (
    <div className="wrap py-10 sm:py-14">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:items-start">
        <div>
          <div className="chip">{t.meet.chip}</div>
          <h1 className="h1 mt-4">
            {t.meet.title1}
            <br />
            <span className="text-gold-300">{t.meet.title2}</span>
          </h1>
          <p className="muted mt-4 max-w-md">
            {content.capacity} {t.common.perStop}. {t.meet.sub}
          </p>

          <div className="mt-8">
            <div className="label">{t.meet.onBoard}</div>
            <div className="space-y-3">
              {stops.length === 0 && (
                <div className="card muted">{t.meet.noStops}</div>
              )}
              {stops.map((s) => {
                const left = Math.max(0, content.capacity - s.seats);
                return (
                  <div key={`${s.city}-${s.date}`} className="card flex items-center justify-between !p-4">
                    <div>
                      <div className="font-semibold text-white">{s.city}</div>
                      <div className="text-xs text-white/45">{formatDate(s.date, locale)}</div>
                    </div>
                    <span className={`chip ${left < 10 ? "!text-ember-500" : ""}`}>
                      {left} {t.meet.left}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="card !p-4">
              <div className="label">{t.meet.included}</div>
              <ul className="mt-2 space-y-1.5 text-sm text-white/60">
                {t.meet.includedList.map((x) => <li key={x}>· {x}</li>)}
              </ul>
            </div>
            <div className="card !p-4">
              <div className="label">{t.meet.rules}</div>
              <ul className="mt-2 space-y-1.5 text-sm text-white/60">
                {t.meet.rulesList.map((x) => <li key={x}>· {x}</li>)}
              </ul>
            </div>
          </div>
        </div>

        <MeetGreetForm cities={content.cities} capacity={content.capacity} t={t} />
      </div>
    </div>
  );
}
