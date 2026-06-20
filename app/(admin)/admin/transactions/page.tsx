import { AdminTransactionsTable } from "@/components/admin/admin-transactions-table";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function AdminTransactionsPage() {
  return (
    <DashboardShell admin title="Transaction monitoring" subtitle="Observe subscriptions, portfolio actions, DCA setups, and alert creation patterns.">
      <AdminTransactionsTable />
    </DashboardShell>
  );
}
