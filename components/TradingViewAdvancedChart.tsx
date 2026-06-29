"use client";

import { Card } from "@/components/ui/card";
import { useTradingViewAdvancedChart } from "../app/hooks/useTradingViewAdvancedChart";

interface Props {
  symbol: string;
}

export default function TradingViewAdvancedChart({
  symbol,
}: Props) {
  const ref = useTradingViewAdvancedChart(symbol);

  return (
    <Card className="h-[500px] p-4">
      <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">
        TradingView
      </p>

      <h2 className="mt-2 text-2xl font-semibold">
        {symbol}
      </h2>

      <div
        ref={ref}
        className="mt-4 h-[420px] w-full rounded-xl overflow-hidden"
      />
    </Card>
  );
}