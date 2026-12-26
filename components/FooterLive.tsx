"use client";

import { Footer } from "@/components/Footer";
import { useContent } from "@/lib/deviceStore";
import { SITE } from "@/lib/site";
import type { Dict } from "@/lib/i18n";

/** Footer that follows the content saved on this device. */
export function FooterLive({ t }: { t: Dict }) {
  const content = useContent();
  return (
    <Footer
      email={content.email}
      brand={content.brand}
      socials={content.socials}
      timezone={SITE.timezone}
      t={t}
    />
  );
}
