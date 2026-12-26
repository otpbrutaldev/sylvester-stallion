import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { FooterLive } from "@/components/FooterLive";
import { PwaRegister } from "@/components/PwaRegister";
import { SITE } from "@/lib/site";
import { dict, dirFor } from "@/lib/i18n";
import { getLocaleState } from "@/lib/locale";

export const metadata: Metadata = {
  metadataBase: new URL("https://sylvesterstallion.com"),
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s · ${SITE.name}`,
  },
  description:
    "Book a one-on-one with Sylvester Stallion. Meet & greet dates, private chat, and monthly giveaways.",
  openGraph: {
    title: `${SITE.name} — ${SITE.tagline}`,
    description:
      "Book a one-on-one with Sylvester Stallion. Meet & greet dates, private chat, and monthly giveaways.",
    images: ["/banner.jpg"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    images: ["/banner.jpg"],
  },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: SITE.name,
  },
};

export const viewport: Viewport = {
  themeColor: "#07070a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const { locale, auto } = getLocaleState();
  const t = dict(locale);

  return (
    <html lang={locale} dir={dirFor(locale)}>
      <body className="min-h-screen antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-gold-500 focus:px-4 focus:py-2 focus:text-ink-950"
        >
          {t.nav.skip}
        </a>
        <Nav locale={locale} auto={auto} t={t} />
        <main id="main">{children}</main>
        <FooterLive />
        <PwaRegister />
      </body>
    </html>
  );
}
