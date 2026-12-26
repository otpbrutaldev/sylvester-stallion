"use client";

import { useAdminSession, useHydrated } from "@/lib/deviceStore";
import { AdminApp } from "./AdminApp";
import { AdminLogin } from "./AdminLogin";

/**
 * Device-remembered admin gate. Once signed in, the desk stays open on this
 * device - across reloads, tabs and browser restarts - until Sign out is clicked.
 */
export function AdminGate() {
  const session = useAdminSession();
  const hydrated = useHydrated();

  // Avoid flashing the sign-in form while the device store hydrates.
  if (!hydrated) {
    return (
      <div className="wrap py-16">
        <div className="card muted">Opening the desk…</div>
      </div>
    );
  }

  return session ? <AdminApp /> : <AdminLogin />;
}
