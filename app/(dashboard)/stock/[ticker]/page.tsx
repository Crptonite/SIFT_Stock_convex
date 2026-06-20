import { QuickPromptPanel } from "@/components/ai/quick-prompt-panel";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { LiveChart } from "@/components/market/live-chart";
import { StockSearchPanel } from "@/components/market/stock-search-panel";
import { Card } from "@/components/ui/card";

export default async function StockDetailPage({ params }: { params: Promise<{ ticker: string }> }) {
  const { ticker } = await params;

  return (
    <DashboardShell
      title={`${ticker.toUpperCase()} intelligence profile`}
      subtitle="The stock detail page is the product center of gravity: quote, chart, financials, news, AI summary, sentiment, and alerts."
    >
      <StockSearchPanel />
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <LiveChart symbol={ticker.toUpperCase()} />
        <div className="space-y-6">
          <QuickPromptPanel symbol={ticker.toUpperCase()} />
          <Card>
            <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Alerts</p>
            <p className="mt-4 text-sm leading-7 text-zinc-400">Price, dividend yield, volume spike, RSI, and news-trigger alert creation lives here.</p>
          </Card>
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {[
          ["Company overview", "Business profile, sector, industry, market cap, exchange, and description."],
          ["Financial statements", "Income statement, balance sheet, cash flow, margins, and trend deltas."],
          ["Key ratios", "P/E, forward P/E, PEG, P/S, debt metrics, ROE, ROIC, and dividend yield."],
          ["Ownership", "Analyst ratings, insider transactions, institutional ownership, and earnings history."]
        ].map(([title, body]) => (
          <Card key={title}>
            <p className="text-xs uppercase tracking-[0.24em] text-emerald-200/80">{title}</p>
            <p className="mt-4 text-sm leading-6 text-zinc-400">{body}</p>
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}
