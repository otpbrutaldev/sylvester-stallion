export default function NotFound() {
  return (
    <div className="wrap grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <div className="font-display text-7xl font-bold text-gold-500/30">404</div>
        <h1 className="h2 mt-4">That door isn&apos;t on the floor plan.</h1>
        <p className="muted mt-2">The page moved or never existed.</p>
        <a href="/" className="btn-gold mt-6 inline-flex">Back to the dashboard</a>
      </div>
    </div>
  );
}
