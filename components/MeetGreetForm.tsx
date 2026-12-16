"use client";

import { useState, type FormEvent } from "react";

type Fields = Record<string, string>;

export function MeetGreetForm({
  cities,
  capacity,
}: {
  cities: string[];
  capacity: number;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState<string>(cities[0] ?? "");
  const [date, setDate] = useState(() => {
    const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  });
  const [guests, setGuests] = useState(1);
  const [notes, setNotes] = useState("");
  const [fields, setFields] = useState<Fields>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ id: string; city: string; date: string } | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setFields({});
    try {
      const res = await fetch("/api/meet-greet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, city, date, guests, notes }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFields(json.fields ?? {});
        setError(
          json.error === "capacity"
            ? "That stop is full. Pick another date or city."
            : json.error === "validation"
              ? "Check the highlighted fields."
              : "Could not reserve. Try again.",
        );
        return;
      }
      setDone(json.meetGreet);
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
        <h3 className="h2 mt-4">Seat held</h3>
        <p className="muted mt-2">
          {done.city} on {done.date}. Reference <span className="text-white">{done.id}</span>.
          The venue details land by email 72 hours out.
        </p>
        <button type="button" className="btn-ghost mt-6" onClick={() => setDone(null)}>
          Reserve another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="mg-name">Full name</label>
          <input id="mg-name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Carter" autoComplete="name" required />
          {fields.name && <p className="err">{fields.name}</p>}
        </div>
        <div>
          <label className="label" htmlFor="mg-email">Email</label>
          <input id="mg-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@domain.com" autoComplete="email" required />
          {fields.email && <p className="err">{fields.email}</p>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-1">
          <label className="label" htmlFor="mg-city">City</label>
          <select id="mg-city" className="input" value={city} onChange={(e) => setCity(e.target.value)}>
            {cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          {fields.city && <p className="err">{fields.city}</p>}
        </div>
        <div>
          <label className="label" htmlFor="mg-date">Date</label>
          <input id="mg-date" type="date" className="input" value={date} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setDate(e.target.value)} required />
          {fields.date && <p className="err">{fields.date}</p>}
        </div>
        <div>
          <label className="label" htmlFor="mg-guests">Guests</label>
          <select id="mg-guests" className="input" value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
          {fields.guests && <p className="err">{fields.guests}</p>}
        </div>
      </div>

      <div>
        <label className="label" htmlFor="mg-notes">Anything the desk should know?</label>
        <textarea id="mg-notes" className="input min-h-[100px] resize-y" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Accessibility, a gift, a photo request — anything." maxLength={1000} />
      </div>

      {error && <p className="rounded-lg border border-ember-500/40 bg-ember-500/10 px-4 py-3 text-sm text-ember-500">{error}</p>}

      <button type="submit" className="btn-gold w-full" disabled={busy}>
        {busy ? "Reserving…" : "Reserve seats"}
      </button>
      <p className="text-center text-[11px] text-white/30">
        {capacity} seats per stop. Held on request, confirmed by the desk.
      </p>
    </form>
  );
}
