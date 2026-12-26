import Link from "next/link";
import type { Dict } from "@/lib/i18n";

export function Footer({
  email,
  brand,
  socials,
  timezone,
  t,
}: {
  email: string;
  brand: string;
  socials: { x: string; instagram: string; youtube: string };
  timezone: string;
  t: Dict;
}) {
  return (
    <footer className="mt-24 border-t border-white/10 bg-ink-950/60">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <div className="font-display text-lg font-bold text-white">{brand.toUpperCase()}</div>
          <p className="muted mt-3 max-w-sm">{t.footer.blurb}</p>
          <p className="mt-5 text-xs text-white/35">
            © {new Date().getFullYear()} {brand}. {t.footer.rights}
          </p>
        </div>

        <div>
          <div className="label">{t.footer.explore}</div>
          <ul className="space-y-2 text-sm text-white/60">
            <li><Link className="hover:text-gold-300" href="/giveaways">{t.footer.giveaways}</Link></li>
            <li><Link className="hover:text-gold-300" href="/chat">{t.footer.chat}</Link></li>
            <li><Link className="hover:text-gold-300" href="/">{t.nav.dashboard}</Link></li>
          </ul>
        </div>

        <div>
          <div className="label">{t.footer.reach}</div>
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
          <span>{t.footer.times} {timezone}.</span>
          <span className="flex items-center gap-4">
            <span>{t.footer.built}</span>
            <Link href="/admin" className="hover:text-gold-300">{t.footer.admin}</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
