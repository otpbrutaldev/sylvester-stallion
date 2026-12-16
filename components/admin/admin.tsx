export type AdminTab = "overview" | "inbox" | "bookings" | "meet" | "giveaways" | "content" | "design";

export function fmt(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function money(n: number): string {
  return `$${n}`;
}

export function StatusPill({ status }: { status: string }) {
  const tone =
    status === "confirmed"
      ? "!border-emerald-500/40 !text-emerald-400"
      : status === "declined"
        ? "!border-ember-500/40 !text-ember-500"
        : "!text-gold-300";
  return <span className={`chip ${tone}`}>{status}</span>;
}

export async function mutate(payload: Record<string, unknown>): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch("/api/admin/mutate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, error: (json as { error?: string }).error ?? "failed" };
  return { ok: true };
}
