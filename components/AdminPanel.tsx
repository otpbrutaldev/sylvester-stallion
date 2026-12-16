"use client";

import { useState } from "react";

type Fields = Record<string, string>;

export function AdminPanel() {
  const [key, setKey] = useState("");
  const [tab, setTab] = useState<"bookings" | "meet" | "draw">("bookings");
  const [data, setData] = useState<unknown>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [gTitle, setGTitle] = useState("");
  const [gPrize, setGPrize] = useState("");
  const [gClose, setGClose] = useState(
    new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 16),
  );

  async function call(path: string, init?: RequestInit) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(path, {
        ...init,
        headers: {
          "x-admin-key": key,
          "Content-Type": "application/json",
          ...(init?.headers ?? {}),
        },
      });
      const json = await res.json();
      if (!res.ok) {
        setError(
          json.error === "unauthorized"
            ? "Bad admin key."
            : JSON.stringify(json.fields ?? json.error ?? "Request failed"),
        );
        return null;
      }
      setData(json);
      return json;
    } catch {
      setError("Network error.");
      return null;
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="card">
        <label className="label" htmlFor="akey">Admin key</label>
        <input
          id="akey"
          className="input"
          type="password"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder="x-admin-key"
          autoComplete="off"
        />
        <p className="mt-2 text-[11px] text-white/35">
          Sent as the <code className="text-white/60">x-admin-key</code> header. Never stored.
        </p>
      </div>

      <div className="flex gap-2">
        {(["bookings", "meet", "draw"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`chip ${tab === t ? "!border-gold-500/50 !text-gold-300" : ""}`}
          >
            {t === "meet" ? "Meet & greet" : t === "draw" ? "New draw" : "Bookings"}
          </button>
        ))}
      </div>

      {tab === "bookings" && (
        <button type="button" className="btn-ghost" disabled={busy || !key} onClick={() => void call("/api/bookings")}>
          Load bookings
        </button>
      )}

      {tab === "meet" && (
        <button type="button" className="btn-ghost" disabled={busy || !key} onClick={() => void call("/api/meet-greet")}>
          Load reservations
        </button>
      )}

      {tab === "draw" && (
        <form
          className="card space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            await call("/api/giveaways", {
              method: "POST",
              body: JSON.stringify({
                title: gTitle,
                prize: gPrize,
                closesAt: new Date(gClose).toISOString(),
              }),
            });
          }}
        >
          <div>
            <label className="label" htmlFor="g-title">Title</label>
            <input id="g-title" className="input" value={gTitle} onChange={(e) => setGTitle(e.target.value)} required />
          </div>
          <div>
            <label className="label" htmlFor="g-prize">Prize</label>
            <input id="g-prize" className="input" value={gPrize} onChange={(e) => setGPrize(e.target.value)} required />
          </div>
          <div>
            <label className="label" htmlFor="g-close">Closes</label>
            <input id="g-close" type="datetime-local" className="input" value={gClose} onChange={(e) => setGClose(e.target.value)} required />
          </div>
          <button type="submit" className="btn-gold" disabled={busy || !key}>Create draw</button>
        </form>
      )}

      {error && (
        <p className="rounded-lg border border-ember-500/40 bg-ember-500/10 px-4 py-3 text-sm text-ember-500">
          {error}
        </p>
      )}

      {data !== null && (
        <pre className="card max-h-[520px] overflow-auto text-xs leading-relaxed text-white/70">
          {JSON.stringify(data, null, 2)}
        </pre>
      )}
    </div>
  );
}
