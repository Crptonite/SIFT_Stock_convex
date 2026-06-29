"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    TradingView: any;
  }
}

export function useTradingViewAdvancedChart(symbol: string) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!container.current) return;

    container.current.innerHTML = "";

    const createWidget = () => {
      if (!window.TradingView) return;

      new window.TradingView.widget({
        autosize: true,
        symbol,
        interval: "15",
        timezone: "Etc/UTC",
        theme: "dark",
        style: "1",
        locale: "en",
        enable_publishing: false,
        allow_symbol_change: false,
        hide_top_toolbar: false,
        hide_legend: false,
        save_image: false,
        studies: [],
        container: container.current,
      });
    };

    if (!window.TradingView) {
      const script = document.createElement("script");

      script.src =
        "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";

      script.async = true;

      script.onload = createWidget;

      document.body.appendChild(script);

      return () => {
        document.body.removeChild(script);
      };
    }

    createWidget();
  }, [symbol]);

  return container;
}