"use client";

import { useState, type FormEvent } from "react";
import type { Dict, Locale } from "@/lib/i18n";
import { intlLocale } from "@/lib/i18n/meta";
import { enterGiveaway, markEntered, useEntered } from "@/lib/deviceStore";

export interface PublicGiveaway {
  id: string;
  title: string;
  prize: string;
  image: string | null;
  closesAt: string;
  entries: number;
  winner: string | null;
  closed: boolean;
}

type Fields = Record<string, string>;

function when(iso: string, locale: Locale) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleString(intlLocale(locale), {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
}

export function GiveawayList({ items, t, locale }: { items: PublicGiveaway[]; t: Dict; locale: Locale }) {
  const entered = useEntered();

  if (items.length === 0) {
    return <div className="card muted">{t.giveaways.none}</div>;
  }

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {items.map((g) => (
        <GiveawayCard
          key={g.id}
          g={g}
          entered={Boolean(entered[g.id])}
          t={t}
          locale={locale}
        />
      ))}
    </div>
  );
}

function GiveawayCard({
  g,
  entered,
  t,
  locale,
}: {
  g: PublicGiveaway;
  entered: boolean;
  t: Dict;
  locale: Locale;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [fields, setFields] = useState<Fields>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setFields({});
    try {
      const res = enterGiveaway(g.id, { name, email });
      if (!res.ok) {
        if (res.error === "validation") {
          setFields(res.fields);
          setError(t.common.checkFields);
        } else if (res.error === "duplicate") {
          setError(t.giveaways.duplicate);
        } else if (res.error === "closed") {
          setError(t.giveaways.closedNow);
        } else {
          setError(t.giveaways.enterFail);
        }
        return;
      }
      markEntered(g.id);
    } catch {
      setError(t.giveaways.enterFail);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`card flex flex-col !p-0 overflow-hidden ${g.closed ? "opacity-80" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {g.image && (
        <img
          src={g.image}
          alt={g.prize}
          className="h-48 w-full object-cover"
          loading="lazy"
          decoding="async"
        />
      )}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-white">{g.title}</h3>
            <p className="muted mt-1">{g.prize}</p>
          </div>
          <span className={`chip ${g.closed ? "!text-white/40" : "!text-gold-300"}`}>
            {g.closed ? t.common.closed : `${g.entries} ${t.common.entries}`}
          </span>
        </div>

        <div className="mt-3 text-[11px] uppercase tracking-wider text-white/35">
          {g.closed ? t.common.closed : `${t.home.closes} ${when(g.closesAt, locale)}`}
        </div>

        {g.winner && (
          <div className="mt-4 rounded-lg border border-gold-500/30 bg-gold-500/10 px-4 py-3 text-sm text-gold-300">
            {t.common.winner}: {g.winner}
          </div>
        )}

        {!g.closed && !entered && (
          <form onSubmit={submit} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <input
                  className="input"
                  placeholder={t.common.name}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                {fields.name && <p className="err">{fields.name}</p>}
              </div>
              <div>
                <input
                  className="input"
                  type="email"
                  placeholder={t.common.email}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                {fields.email && <p className="err">{fields.email}</p>}
              </div>
            </div>
            {error && <p className="text-xs text-ember-500">{error}</p>}
            <button type="submit" className="btn-gold w-full !py-2.5" disabled={busy}>
              {busy ? t.giveaways.entering : t.giveaways.enterFree}
            </button>
          </form>
        )}

        {entered && (
          <div className="mt-4 rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/70">
            {t.giveaways.youAreIn}
          </div>
        )}
      </div>
    </div>
  );
}
