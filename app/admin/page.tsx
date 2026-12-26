import { AdminGate } from "@/components/admin/AdminGate";

export const metadata = {
  title: "Desk",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default function AdminPage() {
  // The admin desk is English-only and always reads left-to-right, even when
  // the public site is in an RTL locale such as Arabic. The session lives on
  // the device and stays unlocked until Sign out is clicked.
  return (
    <div dir="ltr" lang="en" className="text-left">
      <AdminGate />
    </div>
  );
}
