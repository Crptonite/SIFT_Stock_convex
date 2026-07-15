"use client";

import dynamic from "next/dynamic";

const StockMetricsWidgets = dynamic(
  () =>
    import("@/components/market/stock-metrics-widgets").then(m => ({
      default: m.StockMetricsWidgets,
    })),
  { ssr: false, loading: () => <div className="h-96 animate-pulse rounded-xl bg-zinc-800/40" /> }
);

export function StockMetricsWidgetsLoader({ symbol }: { symbol: string }) {
  return <StockMetricsWidgets symbol={symbol} />;
}
