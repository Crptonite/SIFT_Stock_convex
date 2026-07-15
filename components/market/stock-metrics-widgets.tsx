"use client";

import TradingViewWidget from "@/components/market/TradingViewWidget";
import {
  SYMBOL_INFO_WIDGET_CONFIG,
  COMPANY_PROFILE_WIDGET_CONFIG,
  COMPANY_FINANCIALS_WIDGET_CONFIG,
  TECHNICAL_ANALYSIS_WIDGET_CONFIG,
} from "@/lib/constants";

interface StockMetricsWidgetsProps {
  symbol: string;
}

export function StockMetricsWidgets({ symbol }: StockMetricsWidgetsProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <TradingViewWidget
        title="Company Profile"
        scriptUrl="https://s3.tradingview.com/external-embedding/embed-widget-symbol-profile.js"
        config={COMPANY_PROFILE_WIDGET_CONFIG(symbol)}
        height={440}
      />
      <TradingViewWidget
        title="Financials"
        scriptUrl="https://s3.tradingview.com/external-embedding/embed-widget-financials.js"
        config={COMPANY_FINANCIALS_WIDGET_CONFIG(symbol)}
        height={464}
      />
      <TradingViewWidget
        title="Technical Analysis"
        scriptUrl="https://s3.tradingview.com/external-embedding/embed-widget-technical-analysis.js"
        config={TECHNICAL_ANALYSIS_WIDGET_CONFIG(symbol)}
        height={400}
      />
      <TradingViewWidget
        title="Symbol Info"
        scriptUrl="https://s3.tradingview.com/external-embedding/embed-widget-symbol-info.js"
        config={SYMBOL_INFO_WIDGET_CONFIG(symbol)}
        height={170}
      />
    </div>
  );
}
