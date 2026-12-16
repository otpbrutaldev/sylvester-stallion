export const metadata = { title: "Offline" };

export default function OfflinePage() {
  return (
    <div className="wrap grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <div className="font-display text-7xl font-bold text-gold-500/30">···</div>
        <h1 className="h2 mt-4">No line right now.</h1>
        <p className="muted mt-2">The bench is still here. Reconnect and the page reloads on its own.</p>
        <a href="/" className="btn-gold mt-6 inline-flex">Retry</a>
      </div>
    </div>
  );
}
