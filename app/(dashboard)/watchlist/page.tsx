import { DashboardShell } from "@/components/layout/dashboard-shell";
import { WatchlistManager } from "@/components/market/watchlist-manager";

export default function WatchlistPage() {
  return (
    <DashboardShell title="Watchlists" subtitle="Create multiple watchlists, add stocks and ETFs, filter symbols, and keep research targets organized.">
      <WatchlistManager />
    </DashboardShell>
  );
}
