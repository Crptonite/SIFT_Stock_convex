import { Card } from "@/components/ui/card";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function ScreenerPage() {
  return (
    <DashboardShell
      title="Screener workspace"
      subtitle="Market selector, fundamental filters, technical constraints, saved templates, and export actions."
    >
      <Card>
        <p className="text-sm leading-7 text-zinc-400">
          Suggested filters: PE ratio, market cap, dividend yield, EPS growth, revenue growth, 52-week low, RSI, debt-to-equity, and sector.
        </p>
      </Card>
    </DashboardShell>
  );
}
