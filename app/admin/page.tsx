import { AdminPanel } from "@/components/AdminPanel";

export const metadata = {
  title: "Desk",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="wrap max-w-3xl py-10 sm:py-14">
      <div className="chip">Internal</div>
      <h1 className="h1 mt-4">The desk</h1>
      <p className="muted mt-3">
        Bookings, reservations, and draws. Needs the admin key from the environment.
      </p>
      <div className="mt-8">
        <AdminPanel />
      </div>
    </div>
  );
}
