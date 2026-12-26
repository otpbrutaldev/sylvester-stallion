"use client";

import { useState, type FormEvent } from "react";
import { money } from "@/lib/site";
import type { Dict } from "@/lib/i18n";

export interface TierOption {
  id: string;
  label: string;
  blurb: string;
  perks: string[];
}

type Fields = Record<string, string>;

export function BookingForm({
  tiers,
  slots,
  initialTier,
  activationFee,
  t,
}: {
  tiers: TierOption[];
  slots: string[];
  initialTier: string;
  activationFee: number;
  t: Dict;
}) {
  const [tier, setTier] = useState(initialTier);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState(() => {
    const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  });
  const [slot, setSlot] = useState(slots[0] ?? "10:00");
  const [notes, setNotes] = useState("");
  const [fields, setFields] = useState<Fields>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ id: string; date: string; slot: string } | null>(null);

  const active = tiers.find((x) => x.id === tier) ?? tiers[0];

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setFields({});
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, tier, date, slot, notes }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFields(json.fields ?? {});
        setError(
          json.error === "slot_taken"
            ? t.booking.slotTaken
            : json.error === "validation"
              ? t.booking.checkFields
              : t.booking.saveFail,
        );
        return;
      }
      setDone(json.booking);
    } catch {
      setError(t.booking.network);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="card text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-gold-500/40 text-2xl text-gold-300">
          ✓
        </div>
        <h3 className="h2 mt-4">{t.booking.received}</h3>
        <p className="muted mt-2">
          {t.booking.bookingRef} <span className="text-white">{done.id}</span> — {done.date} {done.slot}.{" "}
          {t.booking.receivedBody}
        </p>
        <button type="button" className="btn-ghost mt-6" onClick={() => setDone(null)}>
          {t.booking.bookAnother}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card space-y-5">
      <div>
        <span className="label">{t.booking.tier}</span>
        <div className="grid gap-3 sm:grid-cols-3">
          {tiers.map((x) => (
            <button
              key={x.id}
              type="button"
              onClick={() => setTier(x.id)}
              className={[
                "rounded-xl border p-4 text-left transition",
                tier === x.id
                  ? "border-gold-500/70 bg-gold-500/10"
                  : "border-white/10 bg-ink-900/60 hover:border-white/25",
              ].join(" ")}
            >
              <div className="font-semibold text-white">{x.label}</div>
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-white/45">
          {t.common.activationFee}:{" "}
          <span className="font-semibold text-gold-300">{money(activationFee)}</span>
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="name">{t.common.fullName}</label>
          <input
            id="name"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Carter"
            autoComplete="name"
            required
          />
          {fields.name && <p className="err">{fields.name}</p>}
        </div>
        <div>
          <label className="label" htmlFor="email">{t.common.email}</label>
          <input
            id="email"
            type="email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
            autoComplete="email"
            required
          />
          {fields.email && <p className="err">{fields.email}</p>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="date">{t.common.date}</label>
          <input
            id="date"
            type="date"
            className="input"
            value={date}
            min={new Date().toISOString().slice(0, 10)}
            onChange={(e) => setDate(e.target.value)}
            required
          />
          {fields.date && <p className="err">{fields.date}</p>}
        </div>
        <div>
          <label className="label" htmlFor="slot">{t.booking.timeEst}</label>
          <select id="slot" className="input" value={slot} onChange={(e) => setSlot(e.target.value)}>
            {slots.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          {fields.slot && <p className="err">{fields.slot}</p>}
        </div>
      </div>

      <div>
        <label className="label" htmlFor="notes">{t.booking.topic}</label>
        <textarea
          id="notes"
          className="input min-h-[110px] resize-y"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={t.booking.topicPlaceholder}
          maxLength={1000}
        />
        <div className="mt-1 text-right text-[11px] text-white/30">{notes.length}/1000</div>
      </div>

      {error && <p className="rounded-lg border border-ember-500/40 bg-ember-500/10 px-4 py-3 text-sm text-ember-500">{error}</p>}

      <button type="submit" className="btn-gold w-full" disabled={busy}>
        {busy
          ? t.common.sending
          : `${t.booking.request} ${active?.label ?? ""}${active ? ` — ${t.common.activationFee} ${money(activationFee)}` : ""}`}
      </button>
      <p className="text-center text-[11px] text-white/30">{t.booking.note}</p>
    </form>
  );
}
