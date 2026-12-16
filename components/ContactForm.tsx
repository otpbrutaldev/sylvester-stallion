"use client";

import { useState, type FormEvent } from "react";

type Fields = Record<string, string>;

/** Dashboard contact box -> lands in the admin inbox. */
export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [fields, setFields] = useState<Fields>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setFields({});
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, body }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFields(json.fields ?? {});
        setError(json.error === "validation" ? "Check the highlighted fields." : "Could not send. Try again.");
        return;
      }
      setSent(true);
    } catch {
      setError("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="card text-center">
        <h3 className="h2">Message landed.</h3>
        <p className="muted mt-2">It&apos;s sitting in the desk inbox. Reply comes straight to your email.</p>
        <button type="button" className="btn-ghost mt-5" onClick={() => { setSent(false); setBody(""); setSubject(""); }}>
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="ct-name">Name</label>
          <input id="ct-name" className="input" value={name} onChange={(e) => setName(e.target.value)} required />
          {fields.name && <p className="err">{fields.name}</p>}
        </div>
        <div>
          <label className="label" htmlFor="ct-email">Email</label>
          <input id="ct-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
          {fields.email && <p className="err">{fields.email}</p>}
        </div>
      </div>
      <div>
        <label className="label" htmlFor="ct-subject">Subject</label>
        <input id="ct-subject" className="input" value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={160} required />
        {fields.subject && <p className="err">{fields.subject}</p>}
      </div>
      <div>
        <label className="label" htmlFor="ct-body">Message</label>
        <textarea id="ct-body" className="input min-h-[110px] resize-y" value={body} onChange={(e) => setBody(e.target.value)} maxLength={4000} required />
        {fields.body && <p className="err">{fields.body}</p>}
      </div>
      {error && <p className="rounded-lg border border-ember-500/40 bg-ember-500/10 px-4 py-3 text-sm text-ember-500">{error}</p>}
      <button type="submit" className="btn-gold w-full" disabled={busy}>
        {busy ? "Sending…" : "Send to the desk"}
      </button>
    </form>
  );
}
