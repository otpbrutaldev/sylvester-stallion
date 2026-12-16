import { GiveawayList, type PublicGiveaway } from "@/components/GiveawayList";
import { giveaways } from "@/lib/store";

export const metadata = { title: "Giveaways" };
export const dynamic = "force-dynamic";

export default async function GiveawaysPage() {
  const all = await giveaways.list();
  const items: PublicGiveaway[] = all
    .map((g) => ({
      id: g.id,
      title: g.title,
      prize: g.prize,
      image: g.image,
      closesAt: g.closesAt,
      entries: g.entries.length,
      winner: g.winner,
      closed: Boolean(g.winner) || new Date(g.closesAt).getTime() < Date.now(),
    }))
    .sort((a, b) => Number(a.closed) - Number(b.closed) || a.closesAt.localeCompare(b.closesAt));

  return (
    <div className="wrap py-10 sm:py-14">
      <div className="max-w-2xl">
        <div className="chip">Free to enter</div>
        <h1 className="h1 mt-4">
          Monthly drops.<br />
          <span className="text-gold-300">No purchase.</span>
        </h1>
        <p className="muted mt-4">
          One entry per email per draw. Winner is picked at random when the timer
          closes and contacted by the desk.
        </p>
      </div>

      <div className="mt-10">
        <GiveawayList items={items} />
      </div>

      <div className="mt-10 grid gap-3 sm:grid-cols-3">
        <div className="card !p-4">
          <div className="label">Entry</div>
          <p className="text-sm text-white/60">Name and email. That&apos;s it.</p>
        </div>
        <div className="card !p-4">
          <div className="label">Winner</div>
          <p className="text-sm text-white/60">Random, drawn in public on stream.</p>
        </div>
        <div className="card !p-4">
          <div className="label">Claim</div>
          <p className="text-sm text-white/60">72 hours to reply or it re-draws.</p>
        </div>
      </div>
    </div>
  );
}
