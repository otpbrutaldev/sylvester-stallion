import { Footer } from "@/components/Footer";
import { SITE } from "@/lib/site";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function FooterLive() {
  const content = await getContent();
  return (
    <Footer
      email={content.email}
      brand={content.brand}
      socials={content.socials}
      timezone={SITE.timezone}
    />
  );
}
