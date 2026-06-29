"use client";

import { useState, useEffect, useCallback } from "react";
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

  const fetchQuotes = useCallback(async () => {
    setRows((prev) => prev.map((r) => ({ ...r, loading: true, error: false })));
    const results = await Promise.allSettled(
      UNIVERSE.map((s) =>
        fetch(`/api/market/quote?symbol=${s.symbol}`).then((r) => r.json())
      )
    );
    setRows(
      UNIVERSE.map((s, i) => {
        const result = results[i];
        if (result.status === "fulfilled" && result.value?.data) {
          const d = result.value.data;
          return { ...s, price: d.current, change: d.change, changePercent: d.percentChange, high: d.high, low: d.low, loading: false, error: false };
        }
        return { ...s, price: null, change: null, changePercent: null, high: null, low: null, loading: false, error: true };
      })
    );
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
      className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide cursor-pointer select-none hover:text-gray-900"
      onClick={() => handleSort(k)}
    >
      {label} {sortKey === k ? (sortAsc ? "↑" : "↓") : ""}
    </th>
  );

  const gainers = [...rows].filter((r) => r.changePercent !== null).sort((a, b) => (b.changePercent ?? 0) - (a.changePercent ?? 0)).slice(0, 3);
  const losers  = [...rows].filter((r) => r.changePercent !== null).sort((a, b) => (a.changePercent ?? 0) - (b.changePercent ?? 0)).slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Top movers */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-green-500" />
            <span className="text-sm font-semibold text-gray-700">Top Gainers</span>
          </div>
          {gainers.map((s) => (
            <div key={s.symbol} className="flex justify-between items-center py-1 cursor-pointer hover:bg-gray-50 px-1 rounded" onClick={() => router.push(`/stock/${s.symbol}`)}>
              <div>
                <span className="text-sm font-medium text-gray-900">{s.symbol}</span>
                <span className="text-xs text-gray-500 ml-2">{s.name}</span>
              </div>
              <span className="text-sm font-semibold text-green-600">+{s.changePercent?.toFixed(2)}%</span>
            </div>
          ))}
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <TrendingDown className="w-4 h-4 text-red-500" />
            <span className="text-sm font-semibold text-gray-700">Top Losers</span>
          </div>
          {losers.map((s) => (
            <div key={s.symbol} className="flex justify-between items-center py-1 cursor-pointer hover:bg-gray-50 px-1 rounded" onClick={() => router.push(`/stock/${s.symbol}`)}>
              <div>
                <span className="text-sm font-medium text-gray-900">{s.symbol}</span>
                <span className="text-xs text-gray-500 ml-2">{s.name}</span>
              </div>
              <span className="text-sm font-semibold text-red-600">{s.changePercent?.toFixed(2)}%</span>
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
                  sector === s ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="flex gap-2 items-center">
            <div className="relative">
              <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                placeholder="Search…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-300 w-40"
              />
            </div>
            <Button size="sm" variant="ghost" onClick={fetchQuotes} className="gap-1 text-xs">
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
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <SortHeader label="Symbol" k="symbol" />
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Name</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Sector</th>
                <SortHeader label="Price" k="price" />
                <SortHeader label="Change %" k="changePercent" />
                <SortHeader label="High" k="high" />
                <SortHeader label="Low" k="low" />
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((row) => (
                <tr
                  key={row.symbol}
                  className="hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => router.push(`/stock/${row.symbol}`)}
                >
                  <td className="px-4 py-3 font-semibold text-gray-900">{row.symbol}</td>
                  <td className="px-4 py-3 text-gray-600 max-w-[160px] truncate">{row.name}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600">{row.sector}</span>
                  </td>
                  <td className="px-4 py-3 font-mono text-gray-900">
                    {row.loading ? <span className="text-gray-300">—</span> : row.price != null ? `$${row.price.toFixed(2)}` : "—"}
                  </td>
                  <td className="px-4 py-3 font-mono font-medium">
                    {row.loading ? (
                      <span className="text-gray-300">—</span>
                    ) : row.changePercent != null ? (
                      <span className={row.changePercent >= 0 ? "text-green-600" : "text-red-600"}>
                        {row.changePercent >= 0 ? "+" : ""}{row.changePercent.toFixed(2)}%
                      </span>
                    ) : "—"}
                  </td>
                  <td className="px-4 py-3 font-mono text-gray-600">
                    {row.high != null ? `$${row.high.toFixed(2)}` : "—"}
                  </td>
                  <td className="px-4 py-3 font-mono text-gray-600">
                    {row.low != null ? `$${row.low.toFixed(2)}` : "—"}
                  </td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <button
                      className="p-1 rounded hover:bg-gray-200 text-gray-400 hover:text-gray-700 transition-colors"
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
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-400 text-sm">No stocks match your filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
