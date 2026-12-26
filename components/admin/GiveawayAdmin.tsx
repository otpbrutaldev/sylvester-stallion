"use client";

import { useRef, useState, type FormEvent } from "react";
import {
  createGiveaway,
  deleteGiveaway,
  drawGiveaway,
  isQuotaError,
  saveContent,
  useContent,
  useGiveaways,
} from "@/lib/deviceStore";
import { compressImage, ImageError } from "@/lib/image";
import { fmt } from "./admin";

/** Compress a picked image in the browser so it fits comfortably in device storage. */
async function prepareImage(file: File): Promise<{ url?: string; error?: string }> {
  try {
    const url = await compressImage(file, { maxDim: 1200, quality: 0.82, maxChars: 760_000 });
    return { url };
  } catch (err) {
    if (err instanceof ImageError) {
      return {
        error:
          err.code === "too_large"
            ? "That image is too large. Try a smaller one."
            : err.code === "bad_type"
              ? "PNG, JPEG, WebP or GIF only."
              : "Could not read that image. Try another file.",
      };
    }
    return { error: "Upload failed." };
  }
}

/* --------------------------------- gifts ----------------------------------- */

export function GiftsPanel() {
  const content = useContent();
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function addGift(e: FormEvent) {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setError("Pick an image.");
      return;
    }
    if (title.trim().length < 2) {
      setError("Name the gift.");
      return;
    }
    setBusy(true);
    setError("");
    const up = await prepareImage(file);
    if (!up.url) {
      setError(up.error ?? "Upload failed.");
      setBusy(false);
      return;
    }
    const gift = {
      id: `gf_${Date.now().toString(36)}`,
      title: title.trim(),
      image: up.url,
      createdAt: new Date().toISOString(),
    };
    try {
      saveContent({ ...content, gifts: [gift, ...content.gifts] });
    } catch (err) {
      setError(
        isQuotaError(err)
          ? "Device storage is full. Remove some gift images first."
          : "Could not save the gift on this device.",
      );
      setBusy(false);
      return;
    }
    setBusy(false);
    setTitle("");
    if (fileRef.current) fileRef.current.value = "";
  }

  function removeGift(id: string) {
    setError("");
    try {
      saveContent({ ...content, gifts: content.gifts.filter((g) => g.id !== id) });
    } catch {
      setError("Could not remove the gift on this device.");
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={addGift} className="card space-y-4">
        <div>
          <h3 className="font-display text-lg font-bold text-white">Upload a gift image</h3>
          <p className="muted mt-1">
            Saved on this device and shown in the gift gallery on the Giveaways page. Pick one when you create a giveaway too. PNG/JPEG/WebP/GIF — compressed in your browser.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="gf-title">Gift name</label>
            <input id="gf-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Signed poster" required />
          </div>
          <div>
            <label className="label" htmlFor="gf-file">Image</label>
            <input id="gf-file" ref={fileRef} className="input !py-2.5" type="file" accept="image/png,image/jpeg,image/webp,image/gif" required />
          </div>
        </div>
        {error && <p className="text-sm text-ember-500">{error}</p>}
        <button type="submit" className="btn-gold" disabled={busy}>
          {busy ? "Saving…" : "Add to gift gallery"}
        </button>
      </form>

      <div>
        <div className="label">Gift gallery ({content.gifts.length})</div>
        {content.gifts.length === 0 ? (
          <div className="card muted">No gifts uploaded yet.</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {content.gifts.map((g) => (
              <div key={g.id} className="card overflow-hidden !p-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.image} alt={g.title} className="h-40 w-full object-cover" />
                <div className="flex items-center justify-between gap-2 p-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-white">{g.title}</div>
                    <div className="text-[11px] text-white/35">{fmt(g.createdAt)}</div>
                  </div>
                  <button type="button" className="chip !text-ember-500" onClick={() => removeGift(g.id)}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------- giveaways -------------------------------- */

export function GiveawaysAdmin() {
  const content = useContent();
  const allGiveaways = useGiveaways();
  const [title, setTitle] = useState("");
  const [prize, setPrize] = useState("");
  const [closes, setCloses] = useState(
    new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 16),
  );
  const [image, setImage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const draws = [...allGiveaways].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  async function pickFile() {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setBusy(true);
    setError("");
    const up = await prepareImage(file);
    setBusy(false);
    if (!up.url) {
      setError(up.error ?? "Upload failed.");
      return;
    }
    setImage(up.url);
  }

  function create(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = createGiveaway({
        title,
        prize,
        closesAt: new Date(closes).toISOString(),
        image,
      });
      if (!res.ok) {
        setError(Object.values(res.fields)[0] ?? "Could not create the draw.");
        return;
      }
      setTitle("");
      setPrize("");
      setImage(null);
      if (fileRef.current) fileRef.current.value = "";
    } catch (err) {
      setError(
        isQuotaError(err)
          ? "Device storage is full. Remove some images and try again."
          : "Could not create the draw.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_1.1fr]">
      <form onSubmit={create} className="card space-y-4">
        <div>
          <h3 className="font-display text-lg font-bold text-white">New giveaway</h3>
          <p className="muted mt-1">Image is optional. Upload a gift image or pick one from the gallery. Everything is saved on this device.</p>
        </div>
        <div>
          <label className="label" htmlFor="ga-title">Title</label>
          <input id="ga-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="December drop" required />
        </div>
        <div>
          <label className="label" htmlFor="ga-prize">Prize</label>
          <input id="ga-prize" className="input" value={prize} onChange={(e) => setPrize(e.target.value)} placeholder="Signed poster + call" required />
        </div>
        <div>
          <label className="label" htmlFor="ga-closes">Closes</label>
          <input id="ga-closes" type="datetime-local" className="input" value={closes} onChange={(e) => setCloses(e.target.value)} required />
        </div>

        {content.gifts.length > 0 && (
          <div>
            <div className="label">Or pick a gift from the gallery</div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {content.gifts.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setImage(g.image)}
                  className={`shrink-0 overflow-hidden rounded-lg border ${image === g.image ? "border-gold-500" : "border-white/10"}`}
                  title={g.title}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g.image} alt={g.title} className="h-16 w-16 object-cover" />
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="label" htmlFor="ga-file">Upload gift image</label>
          <input id="ga-file" ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="input !py-2.5" onChange={() => void pickFile()} disabled={busy} />
        </div>

        {image && (
          <div className="relative overflow-hidden rounded-xl border border-white/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt="Prize preview" className="h-40 w-full object-cover" />
            <button type="button" className="absolute right-2 top-2 chip !bg-ink-950/80" onClick={() => setImage(null)}>
              Remove
            </button>
          </div>
        )}

        {error && <p className="text-sm text-ember-500">{error}</p>}
        <button type="submit" className="btn-gold w-full" disabled={busy}>
          {busy ? "Working…" : "Create giveaway"}
        </button>
      </form>

      <div className="space-y-3">
        <div className="label">All draws ({draws.length})</div>
        {draws.length === 0 && <div className="card muted">No draws yet.</div>}
        {draws.map((g) => {
          const closed = Boolean(g.winner) || new Date(g.closesAt).getTime() < Date.now();
          return (
            <div key={g.id} className="card !p-4">
              <div className="flex gap-4">
                {g.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={g.image} alt={g.prize} className="h-20 w-20 shrink-0 rounded-lg object-cover" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-white">{g.title}</div>
                      <div className="truncate text-xs text-white/45">{g.prize}</div>
                    </div>
                    <span className={`chip shrink-0 ${closed ? "!text-white/40" : "!text-gold-300"}`}>
                      {closed ? "Closed" : "Open"}
                    </span>
                  </div>
                  <div className="mt-2 text-[11px] uppercase tracking-wider text-white/35">
                    {g.entries.length} entries · closes {fmt(g.closesAt)}
                  </div>
                  {g.winner && <div className="mt-1 text-xs text-gold-300">Winner: {g.winner}</div>}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {!g.winner && g.entries.length > 0 && (
                      <button
                        type="button"
                        className="btn-ghost !px-3 !py-1.5 !text-xs"
                        disabled={busy}
                        onClick={() => {
                          try {
                            const res = drawGiveaway(g.id);
                            if (!res.ok) setError("Could not draw a winner.");
                          } catch {
                            setError("Could not draw a winner.");
                          }
                        }}
                      >
                        Draw winner
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn-ghost !px-3 !py-1.5 !text-xs !text-ember-500"
                      disabled={busy}
                      onClick={() => {
                        try {
                          deleteGiveaway(g.id);
                        } catch {
                          setError("Could not delete the draw.");
                        }
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
