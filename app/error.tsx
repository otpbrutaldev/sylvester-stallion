"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="wrap grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <h1 className="h2">Something came off the rail.</h1>
        <p className="muted mt-2">The page failed to render.</p>
        <button type="button" onClick={reset} className="btn-gold mt-6">
          Try again
        </button>
      </div>
    </div>
  );
}
