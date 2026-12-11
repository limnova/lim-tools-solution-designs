import { redirect } from "next/navigation";
import { io } from "next/cache";
import { auth } from "@/auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { getAdminShellData } from "@/lib/admin";

export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Auth.js reads Web Crypto, which cannot be prerendered. Keep the whole
  // admin shell at request time.
  await io();
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/admin");

  const shellData = await getAdminShellData();

  return (
    <AdminShell
      userEmail={session.user.email ?? "admin"}
      shellData={shellData}
    >
      {children}
    </AdminShell>
  );
}
