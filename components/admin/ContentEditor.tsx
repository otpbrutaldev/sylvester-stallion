"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { SiteContent } from "@/lib/content";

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
            Displayed on the large gift box on the dashboard. Changes apply as soon as you save.
          </p>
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
          <div>
            <label className="label" htmlFor="c-rw">Reply window stat</label>
            <input id="c-rw" className="input" value={draft.replyWindow} onChange={(e) => set("replyWindow", e.target.value)} />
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
