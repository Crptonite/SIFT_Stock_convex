import { Card } from "@/components/ui/card";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function MarketsPage() {
  return (
    <DashboardShell title="Markets" subtitle="Macro pulse, sector rotation, major indices, and quick market temperature.">
      <Card>
        <p className="text-sm text-zinc-400">This route is ready for Finnhub-backed market overview modules and cached index snapshots.</p>
      </Card>
    </DashboardShell>
  );
}
