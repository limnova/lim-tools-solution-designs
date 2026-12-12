import "./admin.css";
import { io } from "next/cache";
import { requireAdmin } from "@/lib/admin/access";
import { AdminShell } from "@/components/admin/admin-shell";
import { getAdminShellData } from "@/lib/admin/overview";

export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Auth.js reads Web Crypto, which cannot be prerendered. Keep the whole
  // admin shell at request time.
  await io();
  const user = await requireAdmin();

  const shellData = await getAdminShellData();

  return (
    <AdminShell userEmail={user.email ?? "admin"} shellData={shellData}>
      {children}
    </AdminShell>
  );
}
