import { Card } from "@/components/ui/card";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function NewsPage() {
  return (
    <DashboardShell title="News intelligence" subtitle="Aggregate market news, summarize it with AI, score sentiment, and connect high-impact items to alerts.">
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <p className="text-xs uppercase tracking-[0.3em] text-emerald-200/80">News feed</p>
          <h2 className="mt-3 text-2xl font-semibold text-white">AI-scored market stories</h2>
          <div className="mt-5 space-y-3">
            {["Earnings surprise watch", "Macro rate-sensitive movers", "Semiconductor supply chain", "ETF flow rotation"].map((item, index) => (
              <div key={item} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-white">{item}</p>
                  <span className="rounded-full border border-emerald-300/20 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-100">
                    Impact {82 - index * 9}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-zinc-400">
                  Summary, sentiment, tickers mentioned, and alert eligibility are stored in Convex news intelligence records.
                </p>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Signals</p>
          <div className="mt-4 space-y-4">
            {["Bullish", "Neutral", "Bearish"].map((label, index) => (
              <div key={label}>
                <div className="flex justify-between text-sm text-zinc-300">
                  <span>{label}</span>
                  <span>{[48, 34, 18][index]}%</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-white/8">
                  <div className="h-2 rounded-full bg-emerald-300" style={{ width: `${[48, 34, 18][index]}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </DashboardShell>
  );
}
