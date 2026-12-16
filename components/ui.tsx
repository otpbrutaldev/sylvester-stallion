import type { ReactNode } from "react";

export function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="card !p-5">
      <div className="label">{label}</div>
      <div className="mt-1 font-display text-3xl font-bold text-white">{value}</div>
      {hint && <div className="mt-1 text-xs text-white/40">{hint}</div>}
    </div>
  );
}

export function SectionHead({
  kicker,
  title,
  sub,
  right,
}: {
  kicker?: string;
  title: string;
  sub?: string;
  right?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {kicker && <div className="label">{kicker}</div>}
        <h2 className="h2">{title}</h2>
        {sub && <p className="muted mt-1.5 max-w-xl">{sub}</p>}
      </div>
      {right}
    </div>
  );
}
