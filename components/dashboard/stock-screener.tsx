"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, TrendingUp, TrendingDown, RefreshCw, Plus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type StockRow = {
  symbol: string;
  name: string;
  sector: string;
  price: number | null;
  change: number | null;
  changePercent: number | null;
  high: number | null;
  low: number | null;
  loading: boolean;
  error: boolean;
};

const UNIVERSE: { symbol: string; name: string; sector: string }[] = [
  // Technology
  { symbol: "AAPL",  name: "Apple",               sector: "Technology" },
  { symbol: "MSFT",  name: "Microsoft",            sector: "Technology" },
  { symbol: "NVDA",  name: "NVIDIA",               sector: "Technology" },
  { symbol: "GOOGL", name: "Alphabet",             sector: "Technology" },
  { symbol: "META",  name: "Meta Platforms",       sector: "Technology" },
  { symbol: "AMZN",  name: "Amazon",               sector: "Technology" },
  { symbol: "TSM",   name: "TSMC",                 sector: "Technology" },
  { symbol: "AVGO",  name: "Broadcom",             sector: "Technology" },
  { symbol: "AMD",   name: "AMD",                  sector: "Technology" },
  { symbol: "INTC",  name: "Intel",                sector: "Technology" },
  // Financials
  { symbol: "JPM",   name: "JPMorgan Chase",       sector: "Financials" },
  { symbol: "BAC",   name: "Bank of America",      sector: "Financials" },
  { symbol: "GS",    name: "Goldman Sachs",        sector: "Financials" },
  { symbol: "MS",    name: "Morgan Stanley",       sector: "Financials" },
  { symbol: "V",     name: "Visa",                 sector: "Financials" },
  { symbol: "MA",    name: "Mastercard",           sector: "Financials" },
  // Healthcare
  { symbol: "JNJ",   name: "Johnson & Johnson",    sector: "Healthcare" },
  { symbol: "UNH",   name: "UnitedHealth",         sector: "Healthcare" },
  { symbol: "LLY",   name: "Eli Lilly",            sector: "Healthcare" },
  { symbol: "PFE",   name: "Pfizer",               sector: "Healthcare" },
  { symbol: "ABBV",  name: "AbbVie",               sector: "Healthcare" },
  // Energy
  { symbol: "XOM",   name: "ExxonMobil",           sector: "Energy" },
  { symbol: "CVX",   name: "Chevron",              sector: "Energy" },
  { symbol: "COP",   name: "ConocoPhillips",       sector: "Energy" },
  // Consumer
  { symbol: "TSLA",  name: "Tesla",                sector: "Consumer" },
  { symbol: "HD",    name: "Home Depot",           sector: "Consumer" },
  { symbol: "MCD",   name: "McDonald's",           sector: "Consumer" },
  { symbol: "NKE",   name: "Nike",                 sector: "Consumer" },
  { symbol: "SBUX",  name: "Starbucks",            sector: "Consumer" },
  // Industrials
  { symbol: "BA",    name: "Boeing",               sector: "Industrials" },
  { symbol: "CAT",   name: "Caterpillar",          sector: "Industrials" },
  { symbol: "GE",    name: "GE Aerospace",         sector: "Industrials" },
  // Communication
  { symbol: "NFLX",  name: "Netflix",              sector: "Communication" },
  { symbol: "DIS",   name: "Disney",               sector: "Communication" },
  { symbol: "T",     name: "AT&T",                 sector: "Communication" },
];

const SECTORS = ["All", ...Array.from(new Set(UNIVERSE.map((s) => s.sector))).sort()];
type SortKey = "symbol" | "price" | "changePercent" | "high" | "low";

export function StockScreener() {
  const router = useRouter();
  const [rows, setRows] = useState<StockRow[]>(
    UNIVERSE.map((s) => ({ ...s, price: null, change: null, changePercent: null, high: null, low: null, loading: true, error: false }))
  );
  const [sector, setSector] = useState("All");
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("changePercent");
  const [sortAsc, setSortAsc] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [hoveredSymbol, setHoveredSymbol] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const tooltipRef = useRef<HTMLDivElement>(null);

  const fetchQuotes = useCallback(async () => {
    setRows((prev) => prev.map((r) => ({ ...r, loading: true, error: false })));
    const symbols = UNIVERSE.map((s) => s.symbol).join(",");
    try {
      const res = await fetch(`/api/market/quotes?symbols=${symbols}`);
      const json = await res.json();
      const batchData: Record<string, { c: number; d: number; dp: number; h: number; l: number }> = json.data ?? {};
      setRows(
        UNIVERSE.map((s) => {
          const q = batchData[s.symbol];
          if (q) {
            return { ...s, price: q.c, change: q.d, changePercent: q.dp, high: q.h, low: q.l, loading: false, error: false };
          }
          return { ...s, price: null, change: null, changePercent: null, high: null, low: null, loading: false, error: true };
        })
      );
    } catch {
      setRows((prev) => prev.map((r) => ({ ...r, loading: false, error: true })));
    }
    setLastRefresh(new Date());
  }, []);

  useEffect(() => { fetchQuotes(); }, [fetchQuotes]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((a) => !a);
    else { setSortKey(key); setSortAsc(key === "symbol"); }
  };

  const filtered = rows
    .filter((r) => sector === "All" || r.sector === sector)
    .filter((r) => {
      const q = search.toLowerCase();
      return !q || r.symbol.toLowerCase().includes(q) || r.name.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      const av = a[sortKey] ?? (sortAsc ? Infinity : -Infinity);
      const bv = b[sortKey] ?? (sortAsc ? Infinity : -Infinity);
      if (typeof av === "string" && typeof bv === "string")
        return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
      return sortAsc ? (av as number) - (bv as number) : (bv as number) - (av as number);
    });

  const SortHeader = ({ label, k }: { label: string; k: SortKey }) => (
    <th
      className="px-4 py-3 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wide cursor-pointer select-none hover:text-zinc-200 transition-colors"
      onClick={() => handleSort(k)}
    >
      {label} {sortKey === k ? (sortAsc ? "↑" : "↓") : ""}
    </th>
  );

  const gainers = [...rows].filter((r) => r.changePercent !== null).sort((a, b) => (b.changePercent ?? 0) - (a.changePercent ?? 0)).slice(0, 3);
  const losers  = [...rows].filter((r) => r.changePercent !== null).sort((a, b) => (a.changePercent ?? 0) - (b.changePercent ?? 0)).slice(0, 3);

  const hoveredRow = hoveredSymbol ? rows.find(r => r.symbol === hoveredSymbol) : null;
  const rangePercent = hoveredRow && hoveredRow.high != null && hoveredRow.low != null && hoveredRow.price != null
    ? Math.min(100, Math.max(0, ((hoveredRow.price - hoveredRow.low) / (hoveredRow.high - hoveredRow.low)) * 100))
    : null;

  return (
    <div className="space-y-6 relative">
      {/* Hover tooltip */}
      {hoveredRow && hoveredRow.price != null && (
        <div
          ref={tooltipRef}
          className="fixed z-50 pointer-events-none"
          style={{ left: tooltipPos.x + 16, top: tooltipPos.y - 8 }}
        >
          <div className="bg-zinc-900 border border-white/10 rounded-xl shadow-2xl p-4 w-56">
            <div className="flex items-baseline justify-between mb-1">
              <span className="text-sm font-bold text-white">{hoveredRow.symbol}</span>
              <span className="text-xs text-zinc-400 truncate ml-2 max-w-[100px]">{hoveredRow.name}</span>
            </div>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-semibold text-white">${hoveredRow.price.toFixed(2)}</span>
              <span className={`text-sm font-medium ${(hoveredRow.changePercent ?? 0) >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                {(hoveredRow.changePercent ?? 0) >= 0 ? "+" : ""}{hoveredRow.changePercent?.toFixed(2)}%
              </span>
            </div>
            {hoveredRow.change != null && (
              <p className="text-xs text-zinc-500 mt-0.5">
                {hoveredRow.change >= 0 ? "+" : ""}${hoveredRow.change.toFixed(2)} today
              </p>
            )}
            {hoveredRow.high != null && hoveredRow.low != null && (
              <div className="mt-3">
                <div className="flex justify-between text-xs text-zinc-500 mb-1">
                  <span>L ${hoveredRow.low.toFixed(2)}</span>
                  <span>H ${hoveredRow.high.toFixed(2)}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-zinc-700 relative">
                  <div
                    className="h-1.5 rounded-full bg-gradient-to-r from-red-500 via-yellow-400 to-emerald-400"
                    style={{ width: `${rangePercent ?? 50}%` }}
                  />
                  <div
                    className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white border-2 border-zinc-900"
                    style={{ left: `calc(${rangePercent ?? 50}% - 4px)` }}
                  />
                </div>
                <p className="text-xs text-zinc-600 mt-1 text-center">Day range</p>
              </div>
            )}
            <p className="text-xs text-zinc-600 mt-3">{hoveredRow.sector}</p>
          </div>
        </div>
      )}
      {/* Top movers */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-semibold text-zinc-200">Top Gainers</span>
          </div>
          {gainers.map((s) => (
            <div key={s.symbol} className="flex justify-between items-center py-1.5 cursor-pointer hover:bg-white/5 px-2 rounded-lg" onClick={() => router.push(`/stock/${s.symbol}`)}>
              <div>
                <span className="text-sm font-semibold text-white">{s.symbol}</span>
                <span className="text-xs text-zinc-500 ml-2">{s.name}</span>
              </div>
              <span className="text-sm font-semibold text-emerald-400">+{s.changePercent?.toFixed(2)}%</span>
            </div>
          ))}
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <TrendingDown className="w-4 h-4 text-red-400" />
            <span className="text-sm font-semibold text-zinc-200">Top Losers</span>
          </div>
          {losers.map((s) => (
            <div key={s.symbol} className="flex justify-between items-center py-1.5 cursor-pointer hover:bg-white/5 px-2 rounded-lg" onClick={() => router.push(`/stock/${s.symbol}`)}>
              <div>
                <span className="text-sm font-semibold text-white">{s.symbol}</span>
                <span className="text-xs text-zinc-500 ml-2">{s.name}</span>
              </div>
              <span className="text-sm font-semibold text-red-400">{s.changePercent?.toFixed(2)}%</span>
            </div>
          ))}
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-wrap gap-3 items-center justify-between">
          <div className="flex gap-2 flex-wrap">
            {SECTORS.map((s) => (
              <button
                key={s}
                onClick={() => setSector(s)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  sector === s
                    ? "bg-emerald-500 text-black"
                    : "bg-white/8 text-zinc-400 hover:bg-white/12 hover:text-zinc-200"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="flex gap-2 items-center">
            <div className="relative">
              <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-zinc-500" />
              <input
                type="text"
                placeholder="Search…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-sm bg-white/8 border border-white/10 text-zinc-200 placeholder-zinc-600 rounded-lg focus:outline-none focus:border-emerald-500 w-40"
              />
            </div>
            <Button size="sm" variant="ghost" onClick={fetchQuotes} className="gap-1 text-xs text-zinc-400 hover:text-zinc-200">
              <RefreshCw className="w-3.5 h-3.5" />
              {lastRefresh ? lastRefresh.toLocaleTimeString() : "Refresh"}
            </Button>
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-white/8">
              <tr>
                <SortHeader label="Symbol" k="symbol" />
                <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wide">Name</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wide">Sector</th>
                <SortHeader label="Price" k="price" />
                <SortHeader label="Change %" k="changePercent" />
                <SortHeader label="High" k="high" />
                <SortHeader label="Low" k="low" />
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((row) => (
                <tr
                  key={row.symbol}
                  className="hover:bg-white/4 cursor-pointer transition-colors"
                  onClick={() => router.push(`/stock/${row.symbol}`)}
                  onMouseEnter={(e) => {
                    setHoveredSymbol(row.symbol);
                    setTooltipPos({ x: e.clientX, y: e.clientY });
                  }}
                  onMouseMove={(e) => setTooltipPos({ x: e.clientX, y: e.clientY })}
                  onMouseLeave={() => setHoveredSymbol(null)}
                >
                  <td className="px-4 py-3 font-semibold text-white">{row.symbol}</td>
                  <td className="px-4 py-3 text-zinc-400 max-w-[160px] truncate">{row.name}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-full text-xs bg-white/8 text-zinc-400">{row.sector}</span>
                  </td>
                  <td className="px-4 py-3 font-mono text-white">
                    {row.loading ? <span className="text-zinc-600">—</span> : row.price != null ? `$${row.price.toFixed(2)}` : "—"}
                  </td>
                  <td className="px-4 py-3 font-mono font-medium">
                    {row.loading ? (
                      <span className="text-zinc-600">—</span>
                    ) : row.changePercent != null ? (
                      <span className={row.changePercent >= 0 ? "text-emerald-400" : "text-red-400"}>
                        {row.changePercent >= 0 ? "+" : ""}{row.changePercent.toFixed(2)}%
                      </span>
                    ) : "—"}
                  </td>
                  <td className="px-4 py-3 font-mono text-zinc-400">
                    {row.high != null ? `$${row.high.toFixed(2)}` : "—"}
                  </td>
                  <td className="px-4 py-3 font-mono text-zinc-400">
                    {row.low != null ? `$${row.low.toFixed(2)}` : "—"}
                  </td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <button
                      className="p-1 rounded hover:bg-white/10 text-zinc-600 hover:text-zinc-200 transition-colors"
                      title="View stock"
                      onClick={() => router.push(`/stock/${row.symbol}`)}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-zinc-600 text-sm">No stocks match your filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
