"use client";

import { memo, useEffect, useRef } from "react";

interface TradingViewWidgetProps {
  scriptUrl: string;
  config: object;
  height?: number;
  title?: string;
}

function TradingViewWidget({ scriptUrl, config, height = 500, title }: TradingViewWidgetProps) {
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
    script.src = scriptUrl;
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({ ...config, autosize: true });
    container.appendChild(script);

    return () => { container.innerHTML = ""; };
  }, [scriptUrl, config]);

  return (
    <div className="rounded-xl border border-white/10 bg-zinc-900 overflow-hidden">
      {title && (
        <div className="px-4 py-3 border-b border-white/10">
          <h3 className="text-sm font-medium text-zinc-300">{title}</h3>
        </div>
      )}
      <div
        ref={containerRef}
        className="tradingview-widget-container w-full"
        style={{ height }}
      />
    </div>
  );
}

export default memo(TradingViewWidget);
