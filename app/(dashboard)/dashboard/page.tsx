import { StockSearchPanel } from "@/components/market/stock-search-panel";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { OverviewGrid } from "@/components/dashboard/overview-grid";

export default function DashboardPage() {
  return (
    <DashboardShell
      title="Portfolio intelligence at a glance"
      subtitle="A premium overview of your holdings, cash position, AI signals, and watchlist pressure points."
    >
      <StockSearchPanel />
      <OverviewGrid />
    </DashboardShell>
  );
}
