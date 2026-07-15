"use client";

import { useEffect, useRef } from "react";

interface LiveChartProps {
  symbol: string;
}

export function LiveChart({ symbol }: LiveChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const tvSymbol = symbol.includes(":") ? symbol : `NASDAQ:${symbol.toUpperCase()}`;

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === "undefined") return;

    container.innerHTML = "";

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
      symbol: tvSymbol,
      interval: "D",
      timezone: "Asia/Singapore",
      theme: "dark",
      style: "1",
      locale: "en",
      allow_symbol_change: true,
      calendar: false,
      hide_top_toolbar: false,
      hide_side_toolbar: false,
      withdateranges: true,
      save_image: true,
      backgroundColor: "rgba(15,15,15,1)",
      gridColor: "rgba(255,255,255,0.04)",
      studies: ["RSI@tv-basicstudies", "MACD@tv-basicstudies", "Volume@tv-basicstudies"],
      support_host: "https://www.tradingview.com",
    });
    container.appendChild(script);

    return () => {
      container.innerHTML = "";
    };
  }, [tvSymbol]);

  return (
    <div
      ref={containerRef}
      className="tradingview-widget-container w-full rounded-xl overflow-hidden"
      style={{ height: "calc(100vh - 220px)", minHeight: 560 }}
    />
  );
}
