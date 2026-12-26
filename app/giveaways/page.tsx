import { GiveawaysClient } from "@/components/GiveawaysClient";
import { dict } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export const metadata = { title: "Giveaways" };
export const dynamic = "force-dynamic";

export default function GiveawaysPage() {
  const locale = getLocale();
  return <GiveawaysClient t={dict(locale)} locale={locale} />;
}
