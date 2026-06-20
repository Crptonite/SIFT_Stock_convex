import { AdminUsersTable } from "@/components/admin/admin-users-table";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function AdminUsersPage() {
  return (
    <DashboardShell admin title="User management" subtitle="Suspend accounts, adjust plans, verify users, and review activity history.">
      <AdminUsersTable />
    </DashboardShell>
  );
}
