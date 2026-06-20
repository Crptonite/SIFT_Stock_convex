import type { CashActivity, Holding, Metric } from "@/lib/types";

export const heroMetrics: Metric[] = [
  { label: "Net worth", value: "$482,900", change: "+6.4% this quarter", tone: "positive" },
  { label: "Cash reserve", value: "$38,240", change: "+$4,100 this week", tone: "positive" },
  { label: "Risk budget", value: "18.2%", change: "Within target band", tone: "neutral" },
  { label: "AI conviction", value: "74 / 100", change: "-2 points today", tone: "negative" }
];

export const holdings: Holding[] = [
  { ticker: "AAPL", name: "Apple", shares: 82, averagePrice: 188.2, currentPrice: 211.42, allocation: 22, pnl: 1904.04 },
  { ticker: "MSFT", name: "Microsoft", shares: 37, averagePrice: 406.14, currentPrice: 432.16, allocation: 19, pnl: 962.74 },
  { ticker: "NVDA", name: "NVIDIA", shares: 55, averagePrice: 101.2, currentPrice: 118.87, allocation: 17, pnl: 971.85 },
  { ticker: "SCHD", name: "Schwab Dividend ETF", shares: 125, averagePrice: 77.18, currentPrice: 80.54, allocation: 13, pnl: 420 },
  { ticker: "BTC", name: "Bitcoin proxy", shares: 3, averagePrice: 61250, currentPrice: 66420, allocation: 11, pnl: 15510 }
];

export const cashActivity: CashActivity[] = [
  { id: "cash-1", type: "deposit", amount: 5000, date: "2026-05-18", status: "settled", note: "Monthly funding" },
  { id: "cash-2", type: "withdrawal", amount: 1200, date: "2026-05-16", status: "settled", note: "Tuition transfer" },
  { id: "cash-3", type: "deposit", amount: 800, date: "2026-05-15", status: "pending", note: "Dividend sweep" }
];

export const marketSnapshot = [
  { symbol: "SPY", price: "584.12", change: "+0.64%" },
  { symbol: "QQQ", price: "514.89", change: "+0.82%" },
  { symbol: "BTC", price: "66,420", change: "+1.22%" },
  { symbol: "GLD", price: "221.30", change: "-0.17%" },
  { symbol: "STI", price: "3,486.42", change: "+0.21%" }
];

export const aiSignals = [
  { ticker: "AAPL", setup: "AI bullish", summary: "Margin resilience remains stronger than peers." },
  { ticker: "MCD", setup: "Dividend quality", summary: "Stable payout profile with defensive revenue mix." },
  { ticker: "O", setup: "REIT watch", summary: "Income attractive, but rates sensitivity still elevated." }
];
