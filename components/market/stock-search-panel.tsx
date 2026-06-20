"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";

import { Card } from "@/components/ui/card";

type SearchResult = {
  description: string;
  displaySymbol: string;
  symbol: string;
  type: string;
};

export function StockSearchPanel() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    const timeout = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/market/search?q=${encodeURIComponent(query)}`);
        const data = await response.json();
        setResults(data.results ?? []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timeout);
  }, [query]);

  return (
    <Card>
      <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Stock search</p>
      <h2 className="mt-3 text-2xl font-semibold text-white">Find a ticker fast</h2>
      <div className="mt-5 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
        <Search className="h-4 w-4 text-zinc-500" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search AAPL, Tesla, DBS, Microsoft"
          className="w-full bg-transparent text-sm text-white outline-none placeholder:text-zinc-500"
        />
      </div>
      <div className="mt-4 space-y-3">
        {loading ? <p className="text-sm text-zinc-500">Searching live symbols...</p> : null}
        {results.map((result) => (
          <Link
            key={`${result.symbol}-${result.displaySymbol}`}
            href={`/stock/${encodeURIComponent(result.displaySymbol || result.symbol)}`}
            className="flex items-center justify-between rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-4 transition hover:bg-white/[0.06]"
          >
            <div>
              <p className="font-medium text-white">{result.displaySymbol || result.symbol}</p>
              <p className="text-sm text-zinc-500">{result.description}</p>
            </div>
            <span className="text-xs uppercase tracking-[0.2em] text-zinc-500">{result.type}</span>
          </Link>
        ))}
        {!loading && query.trim().length >= 2 && results.length === 0 ? (
          <p className="text-sm text-zinc-500">No live search matches found.</p>
        ) : null}
      </div>
    </Card>
  );
}
