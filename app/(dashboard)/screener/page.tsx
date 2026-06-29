import { DashboardShell } from "@/components/layout/dashboard-shell";
import { StockScreener } from "@/components/dashboard/stock-screener";

export default function ScreenerPage() {
  return (
    <DashboardShell
      title="Stock Screener"
      subtitle="Filter and compare stocks by sector, price movement, and technicals."
    >
      <StockScreener />
    </DashboardShell>
  );
}
