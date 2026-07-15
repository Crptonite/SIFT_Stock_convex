"use client";

import { useTradingViewAdvancedChart } from "@/app/hooks/useTradingViewAdvancedChart";

interface Props {
  symbol: string;
  interval?: string;
  theme?: "dark" | "light";
  height?: number;
  allowSymbolChange?: boolean;
  studies?: string[];
}

export default function TradingViewAdvancedChart({
  symbol,
  interval = "D",
  theme = "dark",
  height = 500,
  allowSymbolChange = true,
  studies = ["RSI@tv-basicstudies", "MACD@tv-basicstudies"],
}: Props) {
  const containerRef = useTradingViewAdvancedChart({
    symbol,
    interval,
    theme,
    allowSymbolChange,
    studies,
  });

  return (
    <div
      className="tradingview-widget-container w-full overflow-hidden rounded-xl"
      style={{ height }}
    >
      <div
        ref={containerRef}
        className="tradingview-widget-container__widget h-full w-full"
      />
    </div>
  );
}
