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
  return authed ? <AdminApp /> : <AdminLogin />;
}
