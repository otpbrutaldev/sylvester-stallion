import { contentStore } from "./store";
import { DEFAULT_CONTENT, normalizeContent, type SiteContent } from "./content";

/** Server-side content access (used by the optional HTTP API routes). */
export async function getContent(): Promise<SiteContent> {
  const stored = await contentStore.get<Partial<SiteContent> | null>(null);
  if (!stored) return DEFAULT_CONTENT;
  return normalizeContent(stored);
}

export async function saveContent(next: SiteContent): Promise<SiteContent> {
  const clean = normalizeContent({ ...next, updatedAt: new Date().toISOString() });
  await contentStore.set(clean);
  return clean;
}
