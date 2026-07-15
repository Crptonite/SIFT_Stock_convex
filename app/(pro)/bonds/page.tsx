"use client";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import TradingViewWidget from "@/components/market/TradingViewWidget";

const YIELDS = [
  { label: "1 Month", value: "5.30" },
  { label: "3 Month", value: "5.25" },
  { label: "6 Month", value: "5.10" },
  { label: "1 Year", value: "4.85" },
  { label: "2 Year", value: "4.60" },
  { label: "5 Year", value: "4.35" },
  { label: "10 Year", value: "4.20" },
  { label: "20 Year", value: "4.45" },
  { label: "30 Year", value: "4.40" },
];

const BONDS_OVERVIEW_CONFIG = {
  colorTheme: "dark",
  dateRange: "12M",
  locale: "en",
  isTransparent: true,
  showFloatingTooltip: true,
  plotLineColorGrowing: "#0FEDBE",
  plotLineColorFalling: "#ef4444",
  tabs: [
    {
      title: "Treasuries",
      symbols: [
        { s: "TVC:US10Y", d: "US 10Y Treasury" },
        { s: "TVC:US02Y", d: "US 2Y Treasury" },
        { s: "TVC:US30Y", d: "US 30Y Treasury" },
        { s: "TVC:DE10Y", d: "Germany 10Y" },
        { s: "TVC:GB10Y", d: "UK 10Y Gilt" },
        { s: "TVC:JP10Y", d: "Japan 10Y" },
      ],
    },
  ],
};

export default function BondsPage() {
  const [faceValue, setFaceValue] = useState(1000);
  const [couponRate, setCouponRate] = useState(5);
  const [yearsToMaturity, setYearsToMaturity] = useState(10);
  const [currentPrice, setCurrentPrice] = useState(950);
  const [ytm, setYtm] = useState<number | null>(null);

  function calcYTM() {
    const coupon = (couponRate / 100) * faceValue;
    const n = yearsToMaturity;
    const approx = (coupon + (faceValue - currentPrice) / n) / ((faceValue + currentPrice) / 2);
    setYtm(Math.round(approx * 10000) / 100);
  }

  return (
    <DashboardShell title="Fixed Income" subtitle="Treasury yields, bond market overview, and yield calculator.">
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <TradingViewWidget
            title="Bond Market Overview"
            scriptUrl="https://s3.tradingview.com/external-embedding/embed-widget-market-overview.js"
            config={BONDS_OVERVIEW_CONFIG}
            height={500}
          />
          <Card className="overflow-hidden">
            <div className="px-5 py-4 border-b border-white/8">
              <h3 className="text-sm font-medium text-zinc-200">US Treasury Yield Curve</h3>
              <p className="text-xs text-zinc-500 mt-0.5">Approximate current yields (for reference)</p>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 divide-x divide-white/8">
              {YIELDS.map(y => (
                <div key={y.label} className="p-4 text-center">
                  <p className="text-xs text-zinc-500">{y.label}</p>
                  <p className="text-lg font-semibold text-emerald-400 mt-1">{y.value}%</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card className="p-6 space-y-4 h-fit">
          <h3 className="text-sm font-semibold text-zinc-200">Yield to Maturity Calculator</h3>
          {[
            { label: "Face Value ($)", value: faceValue, set: setFaceValue },
            { label: "Coupon Rate (%)", value: couponRate, set: setCouponRate },
            { label: "Years to Maturity", value: yearsToMaturity, set: setYearsToMaturity },
            { label: "Current Price ($)", value: currentPrice, set: setCurrentPrice },
          ].map(({ label, value, set }) => (
            <div key={label} className="space-y-1">
              <label className="text-xs text-zinc-500 uppercase tracking-wider">{label}</label>
              <input
                type="number"
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                value={value}
                onChange={e => set(Number(e.target.value))}
              />
            </div>
          ))}
          <Button onClick={calcYTM} className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-medium">
            Calculate YTM
          </Button>
          {ytm !== null && (
            <div className="mt-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-4 text-center">
              <p className="text-xs text-zinc-500 uppercase tracking-wider">Yield to Maturity</p>
              <p className="text-3xl font-bold text-emerald-400 mt-1">{ytm}%</p>
              <p className="text-xs text-zinc-600 mt-2">Approximate (using simplified formula)</p>
            </div>
          )}
        </Card>
      </div>
    </DashboardShell>
  );
}
