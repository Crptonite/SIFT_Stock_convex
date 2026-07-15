"use client"
import { Card } from "@/components/ui/card";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import TradingViewWidget from "@/components/market/TradingViewWidget";
import {
  MARKET_OVERVIEW_WIDGET_CONFIG,
  HEATMAP_WIDGET_CONFIG,
  TOP_STORIES_WIDGET_CONFIG,
  MARKET_DATA_WIDGET_CONFIG
} from "@/lib/constants"; // Adjust source file where configs live

export default function MarketsPage() {
  return (
    <div className="flex min-h-screen bg-[#0F0F0F] text-white home-wrapper">
      <section className="grid w-full gap-8 p-6 home-section">
        
        {/* Row 1 */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-1">
            <TradingViewWidget
              title="Market Overview"
              scriptUrl="https://s3.tradingview.com/external-embedding/embed-widget-market-overview.js"
              config={MARKET_OVERVIEW_WIDGET_CONFIG}
              height={600}
            />
          </div>
          <div className="xl:col-span-2">
            <TradingViewWidget
              title="Stock Heatmap"
              scriptUrl="https://s3.tradingview.com/external-embedding/embed-widget-stock-heatmap.js"
              config={HEATMAP_WIDGET_CONFIG}
              height={600}
            />
          </div>
        </div>

        {/* Row 2 */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-1">
            <TradingViewWidget
              title="Top Stories"
              scriptUrl="https://s3.tradingview.com/external-embedding/embed-widget-timeline.js"
              config={TOP_STORIES_WIDGET_CONFIG}
              height={600}
            />
          </div>
          <div className="xl:col-span-2">
            <TradingViewWidget
              title="Market Quotes"
              scriptUrl="https://s3.tradingview.com/external-embedding/embed-widget-market-quotes.js"
              config={MARKET_DATA_WIDGET_CONFIG}
              height={600}
            />
          </div>
        </div>

      </section>
    </div>
    
  );
}

