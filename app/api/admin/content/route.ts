import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getContent, normalizeFee, saveContent, type SiteContent } from "@/lib/content";
import { str } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json({ content: await getContent() });
}

export async function PUT(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const current = await getContent();
  const b = body as Partial<SiteContent>;
  const hero = (b.hero ?? {}) as SiteContent["hero"];
  const socials = (b.socials ?? {}) as SiteContent["socials"];

  const next: SiteContent = {
    ...current,
    brand: str(b.brand ?? current.brand, 80),
    announcement: str(b.announcement ?? current.announcement, 200),
    email: str(b.email ?? current.email, 160),
    bannerUrl: str(b.bannerUrl ?? current.bannerUrl, 300),
    activationFee: normalizeFee(b.activationFee ?? current.activationFee, current.activationFee),
    replyWindow: str(b.replyWindow ?? current.replyWindow, 40),
    capacity: Math.max(1, Math.min(10000, Number(b.capacity ?? current.capacity) || 40)),
    hero: {
      line1: str(hero.line1 ?? current.hero.line1, 80),
      line2: str(hero.line2 ?? current.hero.line2, 80),
      line3: str(hero.line3 ?? current.hero.line3, 80),
      sub: str(hero.sub ?? current.hero.sub, 400),
    },
    socials: {
      x: str(socials.x ?? current.socials.x, 300),
      instagram: str(socials.instagram ?? current.socials.instagram, 300),
      youtube: str(socials.youtube ?? current.socials.youtube, 300),
    },
    tiers: Array.isArray(b.tiers) ? b.tiers : current.tiers,
    cities: Array.isArray(b.cities) ? b.cities.map((c) => String(c)) : current.cities,
    slots: Array.isArray(b.slots) ? b.slots.map((s) => String(s)) : current.slots,
    gifts: Array.isArray(b.gifts) ? b.gifts : current.gifts,
  };

  const saved = await saveContent(next);
  return NextResponse.json({ ok: true, content: saved });
}
