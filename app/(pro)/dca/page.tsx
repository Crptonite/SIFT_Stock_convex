import { Card } from "@/components/ui/card";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function DcaPage() {
  return (
    <DashboardShell title="DCA simulator" subtitle="Recurring contribution planning with simulated allocations and no real brokerage execution in MVP.">
      <Card>
        <p className="text-sm text-zinc-400">This route is designed for recurring purchases, deposits, and allocation policy simulation.</p>
      </Card>
    </DashboardShell>
  );
}
