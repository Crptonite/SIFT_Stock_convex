"use client";

import { Card } from "@/components/ui/card";
import TradingViewAdvancedChart from "@/components/TradingViewAdvancedChart";

type LiveChartProps = {
  symbol: string;
};

export function LiveChart({ symbol }: LiveChartProps) {
  // If the symbol doesn't include an exchange, assume NASDAQ.
  const tradingViewSymbol = symbol.includes(":")
    ? symbol
    : `NASDAQ:${symbol.toUpperCase()}`;

  return (
    <Card className="min-h-[520px]">
      <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">
        Live Chart
      </p>

      <h2 className="mt-3 text-2xl font-semibold text-white">
        {tradingViewSymbol}
      </h2>

      <div className="mt-6 h-[430px]">
        <TradingViewAdvancedChart symbol={tradingViewSymbol} />
      </div>
    </Card>
  );
}