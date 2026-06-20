"use client";

import { Plus, Trash2, TrendingDown, TrendingUp } from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Position = {
  _id: string;
  ticker: string;
  name?: string;
  shares: number;
  averagePrice: number;
  currentPrice?: number;
  dividendYield?: number;
  openedAt: string;
};

type Portfolio = {
  positions: Position[];
  summary: {
    totalCost: number;
    marketValue: number;
    unrealizedGain: number;
    unrealizedGainPercent: number;
    estimatedAnnualDividends: number;
  };
};

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function PortfolioTracker() {
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [draft, setDraft] = useState({
    ticker: "",
    name: "",
    shares: "",
    averagePrice: "",
    currentPrice: "",
    dividendYield: "",
    openedAt: new Date().toISOString().slice(0, 10)
  });
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const response = await fetch("/api/portfolio/positions");
    const json = await response.json();
    if (!response.ok) throw new Error(json.error ?? "Unable to load portfolio.");
    setPortfolio(json);
  }

  useEffect(() => {
    void load().catch((err) => setError(err instanceof Error ? err.message : "Unable to load portfolio."));
  }, []);

  const allocation = useMemo(() => {
    if (!portfolio?.positions.length || portfolio.summary.marketValue <= 0) return [];

    return portfolio.positions.map((position) => {
      const value = position.shares * (position.currentPrice ?? position.averagePrice);
      return {
        ticker: position.ticker,
        percent: (value / portfolio.summary.marketValue) * 100
      };
    });
  }, [portfolio]);

  async function savePosition(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await fetch("/api/portfolio/positions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft)
    });
    setDraft({
      ticker: "",
      name: "",
      shares: "",
      averagePrice: "",
      currentPrice: "",
      dividendYield: "",
      openedAt: new Date().toISOString().slice(0, 10)
    });
    await load();
  }

  async function removePosition(id: string) {
    await fetch(`/api/portfolio/positions/${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-4">
        {[
          ["Market value", portfolio ? money.format(portfolio.summary.marketValue) : "$0.00"],
          ["Cost basis", portfolio ? money.format(portfolio.summary.totalCost) : "$0.00"],
          ["Unrealized gain", portfolio ? money.format(portfolio.summary.unrealizedGain) : "$0.00"],
          ["Annual dividends", portfolio ? money.format(portfolio.summary.estimatedAnnualDividends) : "$0.00"]
        ].map(([label, value]) => (
          <Card key={label} className="p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-zinc-500">{label}</p>
            <p className="mt-3 text-2xl font-semibold text-white">{value}</p>
          </Card>
        ))}
      </div>

      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-emerald-200/80">Performance</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">
              {portfolio ? `${portfolio.summary.unrealizedGainPercent.toFixed(2)}% unrealized` : "No positions yet"}
            </h2>
          </div>
          <div
            className={cn(
              "flex items-center gap-2 rounded-full border px-4 py-2 text-sm",
              (portfolio?.summary.unrealizedGain ?? 0) >= 0
                ? "border-emerald-300/30 bg-emerald-400/10 text-emerald-100"
                : "border-red-300/30 bg-red-400/10 text-red-100"
            )}
          >
            {(portfolio?.summary.unrealizedGain ?? 0) >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
            Gain/loss
          </div>
        </div>
        <div className="mt-5 flex h-12 overflow-hidden rounded-full border border-white/10 bg-white/[0.03]">
          {allocation.map((item) => (
            <div
              key={item.ticker}
              title={`${item.ticker} ${item.percent.toFixed(1)}%`}
              style={{ width: `${Math.max(item.percent, 3)}%` }}
              className="flex items-center justify-center border-r border-zinc-950 bg-emerald-400/70 text-[10px] font-semibold text-zinc-950"
            >
              {item.percent >= 8 ? item.ticker : ""}
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="text-sm font-semibold text-white">Record position</h2>
        <form onSubmit={savePosition} className="mt-4 grid gap-3 md:grid-cols-[100px_1fr_100px_120px_120px_120px_110px_auto]">
          <input value={draft.ticker} onChange={(event) => setDraft((current) => ({ ...current, ticker: event.target.value }))} placeholder="Ticker" className="rounded-2xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none" />
          <input value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} placeholder="Name" className="rounded-2xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none" />
          <input value={draft.shares} onChange={(event) => setDraft((current) => ({ ...current, shares: event.target.value }))} placeholder="Shares" className="rounded-2xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none" />
          <input value={draft.averagePrice} onChange={(event) => setDraft((current) => ({ ...current, averagePrice: event.target.value }))} placeholder="Avg price" className="rounded-2xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none" />
          <input value={draft.currentPrice} onChange={(event) => setDraft((current) => ({ ...current, currentPrice: event.target.value }))} placeholder="Current" className="rounded-2xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none" />
          <input value={draft.dividendYield} onChange={(event) => setDraft((current) => ({ ...current, dividendYield: event.target.value }))} placeholder="Yield %" className="rounded-2xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none" />
          <input type="date" value={draft.openedAt} onChange={(event) => setDraft((current) => ({ ...current, openedAt: event.target.value }))} className="rounded-2xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none" />
          <Button type="submit" disabled={!draft.ticker || !draft.shares || !draft.averagePrice} title="Save position">
            <Plus className="h-4 w-4" />
          </Button>
        </form>
        {error ? <p className="mt-3 text-sm text-amber-300">{error}</p> : null}
      </Card>

      <Card className="p-0">
        <div className="grid grid-cols-[1fr_110px_130px_130px_130px_70px] px-5 py-3 text-xs uppercase tracking-[0.2em] text-zinc-500">
          <span>Holding</span>
          <span>Shares</span>
          <span>Value</span>
          <span>Gain</span>
          <span>Dividend</span>
          <span />
        </div>
        {portfolio?.positions.map((position) => {
          const value = position.shares * (position.currentPrice ?? position.averagePrice);
          const cost = position.shares * position.averagePrice;
          const gain = value - cost;
          return (
            <div key={position._id} className="grid grid-cols-[1fr_110px_130px_130px_130px_70px] items-center border-t border-white/8 px-5 py-4 text-sm">
              <div>
                <p className="font-semibold text-white">{position.ticker}</p>
                <p className="text-xs text-zinc-500">{position.name ?? position.openedAt}</p>
              </div>
              <span className="text-zinc-300">{position.shares}</span>
              <span className="text-zinc-300">{money.format(value)}</span>
              <span className={gain >= 0 ? "text-emerald-200" : "text-red-200"}>{money.format(gain)}</span>
              <span className="text-zinc-300">{position.dividendYield ? `${position.dividendYield}%` : "None"}</span>
              <Button type="button" size="sm" variant="ghost" title="Remove" onClick={() => void removePosition(position._id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          );
        })}
      </Card>
    </div>
  );
}
