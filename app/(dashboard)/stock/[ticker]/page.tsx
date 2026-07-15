import { QuickPromptPanel } from "@/components/ai/quick-prompt-panel";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { LiveChart } from "@/components/market/live-chart";
import { StockSearchPanel } from "@/components/market/stock-search-panel";
import { StockMetricsWidgetsLoader } from "@/components/market/stock-metrics-widgets-loader";
import { Card } from "@/components/ui/card";

export default async function StockDetailPage({
  params,
}: {
  params: Promise<{ ticker: string }>;
}) {
  const { ticker } = await params;
  const symbol = ticker.toUpperCase();

  return (
    <DashboardShell
      title={`${symbol}`}
      subtitle={`Real-time chart, financials, AI analysis, and alerts for ${symbol}.`}
    >
      <StockSearchPanel />

      {/* Full-width chart */}
      <LiveChart symbol={symbol} />

      {/* AI panel + Alerts below */}
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <StockMetricsWidgetsLoader symbol={symbol} />
        <div className="space-y-6">
          <QuickPromptPanel symbol={symbol} />
          <Card>
            <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Alerts</p>
            <p className="mt-4 text-sm leading-7 text-zinc-400">
              Price, dividend yield, volume spike, RSI, and news-trigger alert creation lives here.
            </p>
          </Card>
        </div>
      </div>
    </DashboardShell>
  );
}
