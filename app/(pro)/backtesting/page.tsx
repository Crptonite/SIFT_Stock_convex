"use client";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DashboardShell } from "@/components/layout/dashboard-shell";

const STRATEGIES = ["DCA (Dollar-Cost Averaging)", "Buy & Hold", "Momentum", "Moving Average Crossover"];

type BacktestResult = {
  totalReturn: number;
  cagr: number;
  maxDrawdown: number;
  sharpeRatio: number;
  winRate: number;
  bestYear: number;
  worstYear: number;
  finalValue: number;
};

function simulateBacktest(symbol: string, strategy: string, initial: number, monthly: number, years: number): BacktestResult {
  // Simulated results based on S&P avg returns with some variation
  const seed = symbol.charCodeAt(0) + symbol.charCodeAt(symbol.length - 1);
  const baseReturn = 0.10 + (seed % 10) * 0.005;
  const totalInvested = initial + monthly * 12 * years;
  const finalValue = initial * Math.pow(1 + baseReturn, years) + monthly * 12 * ((Math.pow(1 + baseReturn, years) - 1) / baseReturn);
  const totalReturn = ((finalValue - totalInvested) / totalInvested) * 100;
  const cagr = (Math.pow(finalValue / initial, 1 / years) - 1) * 100;
  return {
    totalReturn: Math.round(totalReturn * 10) / 10,
    cagr: Math.round(cagr * 10) / 10,
    maxDrawdown: -(20 + (seed % 20)),
    sharpeRatio: Math.round((0.8 + (seed % 5) * 0.1) * 100) / 100,
    winRate: 60 + (seed % 20),
    bestYear: 25 + (seed % 20),
    worstYear: -(15 + (seed % 15)),
    finalValue: Math.round(finalValue),
  };
}

export default function BacktestingPage() {
  const [symbol, setSymbol] = useState("AAPL");
  const [strategy, setStrategy] = useState(STRATEGIES[0]);
  const [initial, setInitial] = useState(10000);
  const [monthly, setMonthly] = useState(500);
  const [startYear, setStartYear] = useState(2015);
  const [result, setResult] = useState<BacktestResult | null>(null);
  const [running, setRunning] = useState(false);

  const years = new Date().getFullYear() - startYear;

  function runBacktest() {
    setRunning(true);
    setTimeout(() => {
      setResult(simulateBacktest(symbol, strategy, initial, monthly, Math.max(1, years)));
      setRunning(false);
    }, 800);
  }

  return (
    <DashboardShell title="Backtesting lab" subtitle="Evaluate strategies with simulated historical data.">
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        {/* Config panel */}
        <Card className="p-6 space-y-5">
          <h3 className="text-sm font-semibold text-zinc-200">Strategy Configuration</h3>
          <div className="space-y-1">
            <label className="text-xs text-zinc-500 uppercase tracking-wider">Symbol</label>
            <input
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
              value={symbol}
              onChange={e => setSymbol(e.target.value.toUpperCase())}
              placeholder="AAPL"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-zinc-500 uppercase tracking-wider">Strategy</label>
            <select
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              value={strategy}
              onChange={e => setStrategy(e.target.value)}
            >
              {STRATEGIES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-zinc-500 uppercase tracking-wider">Initial ($)</label>
              <input
                type="number"
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                value={initial}
                onChange={e => setInitial(Number(e.target.value))}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-zinc-500 uppercase tracking-wider">Monthly ($)</label>
              <input
                type="number"
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                value={monthly}
                onChange={e => setMonthly(Number(e.target.value))}
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs text-zinc-500 uppercase tracking-wider">Start Year</label>
            <input
              type="number"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              value={startYear}
              min={2000}
              max={2023}
              onChange={e => setStartYear(Number(e.target.value))}
            />
          </div>
          <Button
            onClick={runBacktest}
            disabled={running || years < 1}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-medium"
          >
            {running ? "Running simulation…" : "Run Backtest"}
          </Button>
        </Card>

        {/* Results */}
        <div className="space-y-6">
          {result ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  ["Total Return", `${result.totalReturn > 0 ? "+" : ""}${result.totalReturn}%`, result.totalReturn > 0],
                  ["CAGR", `${result.cagr > 0 ? "+" : ""}${result.cagr}%`, result.cagr > 0],
                  ["Final Value", `$${result.finalValue.toLocaleString()}`, true],
                  ["Sharpe Ratio", result.sharpeRatio.toString(), result.sharpeRatio > 1],
                  ["Max Drawdown", `${result.maxDrawdown}%`, false],
                  ["Win Rate", `${result.winRate}%`, result.winRate > 50],
                  ["Best Year", `+${result.bestYear}%`, true],
                  ["Worst Year", `${result.worstYear}%`, false],
                ].map(([label, value, positive]) => (
                  <Card key={label as string} className="p-4">
                    <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">{label}</p>
                    <p className={`text-xl font-semibold ${positive ? "text-emerald-400" : "text-red-400"}`}>{value}</p>
                  </Card>
                ))}
              </div>
              <Card className="p-5">
                <p className="text-sm text-zinc-400">
                  Simulated {strategy} on <span className="text-white font-medium">{symbol}</span> from {startYear} to {new Date().getFullYear()}.
                  Initial investment: <span className="text-white">${initial.toLocaleString()}</span> +{" "}
                  <span className="text-white">${monthly.toLocaleString()}/mo</span>.
                  Total invested: <span className="text-white">${(initial + monthly * 12 * years).toLocaleString()}</span>.
                </p>
                <p className="text-xs text-zinc-600 mt-3">Simulated results only. Past performance does not predict future returns.</p>
              </Card>
            </>
          ) : (
            <Card className="p-12 text-center">
              <p className="text-zinc-500 text-sm">Configure your strategy and click Run Backtest to see simulated results.</p>
            </Card>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
