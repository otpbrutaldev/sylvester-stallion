"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { SiteContent, TierContent } from "@/lib/content";

function Lines({ value, onChange, rows = 4 }: { value: string[]; onChange: (v: string[]) => void; rows?: number }) {
  const joined = value.join("\n");
  const [text, setText] = useState(joined);
  useEffect(() => {
    setText(joined);
  }, [joined]);
  return (
    <textarea
      className="input resize-y font-mono text-xs"
      rows={rows}
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        onChange(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean));
      }}
    />
  );
}

export function ContentEditor({
  content,
  onSaved,
}: {
  content: SiteContent;
  onSaved: () => void;
}) {
  const [draft, setDraft] = useState<SiteContent>(content);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    setDraft(content);
  }, [content]);

  function set<K extends keyof SiteContent>(key: K, value: SiteContent[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  function setHero(key: keyof SiteContent["hero"], value: string) {
    setDraft((d) => ({ ...d, hero: { ...d.hero, [key]: value } }));
  }

  function setSocial(key: keyof SiteContent["socials"], value: string) {
    setDraft((d) => ({ ...d, socials: { ...d.socials, [key]: value } }));
  }

  function setTier(idx: number, patch: Partial<TierContent>) {
    setDraft((d) => ({
      ...d,
      tiers: d.tiers.map((t, i) => (i === idx ? { ...t, ...patch } : t)),
    }));
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErr("Save failed.");
        return;
      }
      setMsg("Saved. The public site is updated.");
      onSaved();
    } catch {
      setErr("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-6">
      {err && <p className="rounded-lg border border-ember-500/40 bg-ember-500/10 px-4 py-3 text-sm text-ember-500">{err}</p>}
      {msg && <p className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">{msg}</p>}

      <div className="card space-y-4">
        <h3 className="font-display text-lg font-bold text-white">Dashboard copy</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="c-brand">Brand name</label>
            <input id="c-brand" className="input" value={draft.brand} onChange={(e) => set("brand", e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="c-ann">Announcement bar (blank hides it)</label>
            <input id="c-ann" className="input" value={draft.announcement} onChange={(e) => set("announcement", e.target.value)} />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="h1">Hero line 1</label>
            <input id="h1" className="input" value={draft.hero.line1} onChange={(e) => setHero("line1", e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="h2">Hero line 2 (gold)</label>
            <input id="h2" className="input" value={draft.hero.line2} onChange={(e) => setHero("line2", e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="h3">Hero line 3</label>
            <input id="h3" className="input" value={draft.hero.line3} onChange={(e) => setHero("line3", e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="hsub">Hero paragraph</label>
          <textarea id="hsub" className="input min-h-[80px] resize-y" value={draft.hero.sub} onChange={(e) => setHero("sub", e.target.value)} />
        </div>
      </div>

      <div className="card space-y-4">
        <h3 className="font-display text-lg font-bold text-white">Pricing</h3>
        <div className="grid items-end gap-4 sm:grid-cols-[220px_1fr]">
          <div>
            <label className="label" htmlFor="c-fee">Package activation fee (USD)</label>
            <input
              id="c-fee"
              className="input"
              type="number"
              min={0}
              max={1000000}
              step={1}
              value={draft.activationFee}
              onChange={(e) => set("activationFee", Math.max(0, Math.round(Number(e.target.value) || 0)))}
            />
          </div>
          <p className="text-xs leading-relaxed text-white/45">
            This single amount is shown on the dashboard, the booking page and the booking form instead of
            per-tier prices. Changes apply as soon as you save.
          </p>
        </div>
      </div>

      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-white">Tiers</h3>
          <button
            type="button"
            className="btn-ghost !px-3 !py-1.5 !text-xs"
            onClick={() =>
              set("tiers", [
                ...draft.tiers,
                {
                  id: `tier-${Date.now().toString(36)}`,
                  label: "New tier",
                  price: 0,
                  blurb: "",
                  perks: [],
                },
              ])
            }
          >
            + Add tier
          </button>
        </div>
        {draft.tiers.map((t, i) => (
          <div key={t.id} className="rounded-xl border border-white/10 bg-ink-900/50 p-4">
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <div>
                <label className="label">Label</label>
                <input className="input" value={t.label} onChange={(e) => setTier(i, { label: e.target.value })} />
              </div>
              <div>
                <label className="label">Blurb</label>
                <input className="input" value={t.blurb} onChange={(e) => setTier(i, { blurb: e.target.value })} />
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  className="btn-ghost !px-3 !py-2.5 !text-xs !text-ember-500"
                  disabled={draft.tiers.length <= 1}
                  onClick={() => set("tiers", draft.tiers.filter((_, x) => x !== i))}
                >
                  Remove
                </button>
              </div>
            </div>
            <div className="mt-3">
              <label className="label">Perks (one per line)</label>
              <Lines value={t.perks} onChange={(perks) => setTier(i, { perks })} rows={3} />
            </div>
          </div>
        ))}
      </div>

      <div className="card space-y-4">
        <h3 className="font-display text-lg font-bold text-white">Meet &amp; greet</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="c-cap">Seats per stop</label>
            <input id="c-cap" className="input" type="number" min={1} max={10000} value={draft.capacity} onChange={(e) => set("capacity", Number(e.target.value))} />
          </div>
          <div>
            <label className="label" htmlFor="c-rw">Reply window stat</label>
            <input id="c-rw" className="input" value={draft.replyWindow} onChange={(e) => set("replyWindow", e.target.value)} />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Cities (one per line)</label>
            <Lines value={draft.cities} onChange={(v) => set("cities", v)} rows={6} />
          </div>
          <div>
            <label className="label">Booking slots (HH:MM, one per line)</label>
            <Lines value={draft.slots} onChange={(v) => set("slots", v)} rows={6} />
          </div>
        </div>
      </div>

      <div className="card space-y-4">
        <h3 className="font-display text-lg font-bold text-white">Contact &amp; links</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="c-email">Public email</label>
            <input id="c-email" className="input" type="email" value={draft.email} onChange={(e) => set("email", e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="c-banner">Banner image path / URL</label>
            <input id="c-banner" className="input" value={draft.bannerUrl} onChange={(e) => set("bannerUrl", e.target.value)} />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="s-x">X / Twitter</label>
            <input id="s-x" className="input" value={draft.socials.x} onChange={(e) => setSocial("x", e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="s-ig">Instagram</label>
            <input id="s-ig" className="input" value={draft.socials.instagram} onChange={(e) => setSocial("instagram", e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="s-yt">YouTube</label>
            <input id="s-yt" className="input" value={draft.socials.youtube} onChange={(e) => setSocial("youtube", e.target.value)} />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn-gold" disabled={busy}>
          {busy ? "Saving…" : "Save site content"}
        </button>
        <button type="button" className="btn-ghost" onClick={() => { setDraft(content); setMsg(""); setErr(""); }}>
          Reset
        </button>
        <span className="text-xs text-white/30">
          Last saved: {draft.updatedAt === new Date(0).toISOString() ? "defaults" : new Date(content.updatedAt).toLocaleString()}
        </span>
      </div>
    </form>
  );
}
