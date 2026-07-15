"use client";

import { useEffect, useRef } from "react";

export function useTradingViewAdvancedChart(
  symbol: string,
  options?: {
    interval?: string;
    theme?: "dark" | "light";
    allowSymbolChange?: boolean;
    studies?: string[];
  }
) {
  const {
    interval = "D",
    theme = "dark",
    allowSymbolChange = true,
    studies = ["RSI@tv-basicstudies", "MACD@tv-basicstudies"],
  } = options ?? {};

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !containerRef.current) return;

    const container = containerRef.current;
    container.innerHTML = "";

    // __widget div must exist before the script runs
    const widgetDiv = document.createElement("div");
    widgetDiv.className = "tradingview-widget-container__widget";
    widgetDiv.style.height = "100%";
    widgetDiv.style.width = "100%";
    container.appendChild(widgetDiv);

    const script = document.createElement("script");
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol,
      interval,
      timezone: "Asia/Singapore",
      theme,
      style: "1",
      locale: "en",
      allow_symbol_change: allowSymbolChange,
      hide_top_toolbar: false,
      hide_side_toolbar: false,
      save_image: false,
      studies,
    });
    container.appendChild(script);

    return () => { container.innerHTML = ""; };
  }, [symbol, interval, theme, allowSymbolChange, studies]);

  return containerRef;
}
