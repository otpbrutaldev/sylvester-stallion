import Link from "next/link";
import { dict } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export const metadata = { title: "Offline" };
export const dynamic = "force-dynamic";

export default function OfflinePage() {
  const t = dict(getLocale());
  return (
    <div className="wrap grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <div className="font-display text-7xl font-bold text-gold-500/30">···</div>
        <h1 className="h2 mt-4">{t.offline.title}</h1>
        <p className="muted mt-2">{t.offline.body}</p>
        <Link href="/" className="btn-gold mt-6 inline-flex">{t.common.retry}</Link>
      </div>
    </div>
  );
}
