import { MoomooDesk } from "@/components/dashboard/moomoo-desk";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function MoomooPage() {
  return (
    <DashboardShell
      title="Moomoo Desk"
      subtitle="A dedicated desk for OpenD status, market data, paper trading workflows, and realtime subscription operations."
    >
      <MoomooDesk />
    </DashboardShell>
  );
}
