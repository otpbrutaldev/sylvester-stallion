import type { MetadataRoute } from "next";

const BASE = "https://sylvesterstallion.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${BASE}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/booking`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/meet-greet`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/chat`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/giveaways`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
  ];
}
