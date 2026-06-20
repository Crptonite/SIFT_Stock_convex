import { Card } from "@/components/ui/card";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function BacktestingPage() {
  return (
    <DashboardShell title="Backtesting lab" subtitle="Evaluate DCA, dividend, momentum, and crossover strategies with historical data.">
      <Card>
        <p className="text-sm text-zinc-400">Kept as a later-phase route to avoid overweighting infrastructure before core retention loops are healthy.</p>
      </Card>
    </DashboardShell>
  );
}
