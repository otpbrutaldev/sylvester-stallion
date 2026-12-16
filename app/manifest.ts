import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sylvester Stallion — Book the bench",
    short_name: "Stallion",
    description:
      "Bookings, meet & greets, private chat, and giveaways. Straight from the desk.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#07070a",
    theme_color: "#07070a",
    categories: ["entertainment", "lifestyle"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      { name: "Book a one-on-one", url: "/booking" },
      { name: "Meet & greet", url: "/meet-greet" },
      { name: "Giveaways", url: "/giveaways" },
      { name: "Private chat", url: "/chat" },
    ],
  };
}
