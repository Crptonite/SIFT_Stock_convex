import { Card } from "@/components/ui/card";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function AdminRiskPage() {
  return (
    <DashboardShell admin title="Risk monitoring" subtitle="Spot bots, scraping, suspicious API patterns, spam, and fake account behavior.">
      <Card>
        <p className="text-sm text-zinc-400">This area is reserved for system abuse monitoring and operational controls.</p>
      </Card>
    </DashboardShell>
  );
}
