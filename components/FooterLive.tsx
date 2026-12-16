import { Footer } from "@/components/Footer";
import { SITE } from "@/lib/site";
import { getContent } from "@/lib/content";
import { dict } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export const dynamic = "force-dynamic";

export async function FooterLive() {
  const content = await getContent();
  const locale = getLocale();
  return (
    <Footer
      email={content.email}
      brand={content.brand}
      socials={content.socials}
      timezone={SITE.timezone}
      t={dict(locale)}
    />
  );
}
