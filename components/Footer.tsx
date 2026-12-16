import Link from "next/link";

export function Footer({
  email,
  brand,
  socials,
  timezone,
}: {
  email: string;
  brand: string;
  socials: { x: string; instagram: string; youtube: string };
  timezone: string;
}) {
  return (
    <footer className="mt-24 border-t border-white/10 bg-ink-950/60">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <div className="font-display text-lg font-bold text-white">{brand.toUpperCase()}</div>
          <p className="muted mt-3 max-w-sm">
            One-on-ones, meet &amp; greets, private chat, and monthly giveaways.
            Everything runs off the booking desk — no middlemen.
          </p>
          <p className="mt-5 text-xs text-white/35">
            © {new Date().getFullYear()} {brand}. All rights reserved.
          </p>
        </div>

        <div>
          <div className="label">Book</div>
          <ul className="space-y-2 text-sm text-white/60">
            <li><Link className="hover:text-gold-300" href="/booking">One-on-one call</Link></li>
            <li><Link className="hover:text-gold-300" href="/meet-greet">Meet &amp; greet</Link></li>
            <li><Link className="hover:text-gold-300" href="/chat">Private chat</Link></li>
            <li><Link className="hover:text-gold-300" href="/giveaways">Giveaways</Link></li>
          </ul>
        </div>

        <div>
          <div className="label">Reach</div>
          <ul className="space-y-2 text-sm text-white/60">
            <li>
              <a className="hover:text-gold-300" href={`mailto:${email}`}>{email}</a>
            </li>
            {socials.x && <li><a className="hover:text-gold-300" href={socials.x} rel="noreferrer" target="_blank">X / Twitter</a></li>}
            {socials.instagram && <li><a className="hover:text-gold-300" href={socials.instagram} rel="noreferrer" target="_blank">Instagram</a></li>}
            {socials.youtube && <li><a className="hover:text-gold-300" href={socials.youtube} rel="noreferrer" target="_blank">YouTube</a></li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5 py-5">
        <div className="wrap flex flex-col gap-2 text-[11px] text-white/25 sm:flex-row sm:items-center sm:justify-between">
          <span>Times shown in {timezone}.</span>
          <span>Built for the bench.</span>
        </div>
      </div>
    </footer>
  );
}
