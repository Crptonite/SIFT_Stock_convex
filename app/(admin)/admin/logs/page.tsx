import { Card } from "@/components/ui/card";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function AdminLogsPage() {
  return (
    <DashboardShell admin title="Audit logs" subtitle="Track login attempts, admin actions, deleted watchlists, plan changes, and abuse signals.">
      <Card>
        <p className="text-sm text-zinc-400">Everything sensitive should leave an audit trail here.</p>
      </Card>
    </DashboardShell>
  );
}
