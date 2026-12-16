"use client";

import { useState, type FormEvent } from "react";
import { money } from "@/lib/site";

export interface TierOption {
  id: string;
  label: string;
  price: number;
  blurb: string;
  perks: string[];
}

type Fields = Record<string, string>;

export function BookingForm({
  tiers,
  slots,
  initialTier,
}: {
  tiers: TierOption[];
  slots: string[];
  initialTier: string;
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

  const active = tiers.find((t) => t.id === tier) ?? tiers[0];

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
            ? "That slot is gone. Pick another time."
            : json.error === "validation"
              ? "Check the highlighted fields."
              : "Could not save the booking. Try again.",
        );
        return;
      }
      setDone(json.booking);
    } catch {
      setError("Network error. Try again.");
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
        <h3 className="h2 mt-4">Request received</h3>
        <p className="muted mt-2">
          Booking <span className="text-white">{done.id}</span> — {done.date} at {done.slot}.
          A confirmation lands in your inbox within 24 hours.
        </p>
        <button type="button" className="btn-ghost mt-6" onClick={() => setDone(null)}>
          Book another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card space-y-5">
      <div>
        <span className="label">Tier</span>
        <div className="grid gap-3 sm:grid-cols-3">
          {tiers.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTier(t.id)}
              className={[
                "rounded-xl border p-4 text-left transition",
                tier === t.id
                  ? "border-gold-500/70 bg-gold-500/10"
                  : "border-white/10 bg-ink-900/60 hover:border-white/25",
              ].join(" ")}
            >
              <div className="font-semibold text-white">{t.label}</div>
              <div className="mt-0.5 text-xs text-gold-300">{money(t.price)}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="name">Full name</label>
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
          <label className="label" htmlFor="email">Email</label>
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
          <label className="label" htmlFor="date">Date</label>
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
          <label className="label" htmlFor="slot">Time (EST)</label>
          <select
            id="slot"
            className="input"
            value={slot}
            onChange={(e) => setSlot(e.target.value)}
          >
            {slots.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          {fields.slot && <p className="err">{fields.slot}</p>}
        </div>
      </div>

      <div>
        <label className="label" htmlFor="notes">What do you want to talk about?</label>
        <textarea
          id="notes"
          className="input min-h-[110px] resize-y"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Keep it short. The desk reads every note."
          maxLength={1000}
        />
        <div className="mt-1 text-right text-[11px] text-white/30">{notes.length}/1000</div>
      </div>

      {error && <p className="rounded-lg border border-ember-500/40 bg-ember-500/10 px-4 py-3 text-sm text-ember-500">{error}</p>}

      <button type="submit" className="btn-gold w-full" disabled={busy}>
        {busy ? "Sending…" : `Request ${active?.label ?? "slot"}${active ? ` — ${money(active.price)}` : ""}`}
      </button>
      <p className="text-center text-[11px] text-white/30">
        Requests are confirmed by the desk. No charge until confirmed.
      </p>
    </form>
  );
}
