import { AdminApp } from "@/components/admin/AdminApp";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { isAdmin } from "@/lib/auth";

export const metadata = {
  title: "Desk",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authed = await isAdmin();
  // The admin desk is English-only and always reads left-to-right, even when
  // the public site is in an RTL locale such as Arabic.
  return (
    <div dir="ltr" lang="en" className="text-left">
      {authed ? <AdminApp /> : <AdminLogin />}
    </div>
  );
}
