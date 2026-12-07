import { requireAdminPage } from "@/lib/auth";
import { AdminShell } from "@/components/admin/admin-shell";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdminPage();
  return <AdminShell name={admin.name}>{children}</AdminShell>;
}
