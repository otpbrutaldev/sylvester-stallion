import Link from "next/link";
import { dict } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export const metadata = { title: "404" };
export const dynamic = "force-dynamic";

export default function NotFound() {
  const t = dict(getLocale());
  return (
    <div className="wrap grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <div className="font-display text-7xl font-bold text-gold-500/30">404</div>
        <h1 className="h2 mt-4">{t.notFound.title}</h1>
        <p className="muted mt-2">{t.notFound.body}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-gold">{t.notFound.back}</Link>
          <Link href="/admin" className="btn-ghost">{t.notFound.admin}</Link>
        </div>
        <p className="mt-5 text-xs text-white/35">
          <Link href="/giveaways" className="hover:text-gold-300">{t.nav.giveaways}</Link>
          <span className="mx-2">·</span>
          <Link href="/chat" className="hover:text-gold-300">{t.nav.chat}</Link>
        </p>
      </div>
    </div>
  );
}
