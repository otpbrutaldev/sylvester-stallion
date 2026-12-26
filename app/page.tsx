import { DashboardClient } from "@/components/DashboardClient";
import { dict } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  const locale = getLocale();
  return <DashboardClient t={dict(locale)} locale={locale} />;
}
