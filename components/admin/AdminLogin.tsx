"use client";

import { useState, type FormEvent } from "react";
import { setAdminSession } from "@/lib/deviceStore";

export function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(json.error === "bad_credentials" ? "Wrong username or password." : "Could not sign in.");
        return;
      }
      // Remember the session on this device. It does not expire on its own.
      setAdminSession(username.trim().toLowerCase());
    } catch {
      setError("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wrap grid min-h-[70vh] place-items-center py-16">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-5">
        <div>
          <div className="chip">The desk</div>
          <h1 className="h2 mt-4">Admin sign-in</h1>
          <p className="muted mt-1">Staff only. Stays signed in on this device until you sign out.</p>
        </div>
        <div>
          <label className="label" htmlFor="au">Username</label>
          <input id="au" className="input" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
        </div>
        <div>
          <label className="label" htmlFor="ap">Password</label>
          <input id="ap" className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </div>
        {error && <p className="rounded-lg border border-ember-500/40 bg-ember-500/10 px-4 py-3 text-sm text-ember-500">{error}</p>}
        <button type="submit" className="btn-gold w-full" disabled={busy}>
          {busy ? "Checking…" : "Unlock the desk"}
        </button>
      </form>
    </div>
  );
}
