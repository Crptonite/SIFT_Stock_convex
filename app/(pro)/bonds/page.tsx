import { Card } from "@/components/ui/card";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function BondsPage() {
  return (
    <DashboardShell title="Fixed income" subtitle="Future room for bonds and institutional-style allocation views.">
      <Card>
        <p className="text-sm text-zinc-400">Intentionally parked for a later phase so the MVP stays sharp and legally simpler.</p>
      </Card>
    </DashboardShell>
  );
}
