"use client";

import { Filter, Plus, Trash2 } from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type Watchlist = {
  _id: string;
  name: string;
  items: Array<{
    _id: string;
    ticker: string;
    name?: string;
    assetType: "stock" | "etf" | "crypto" | "other";
    targetPrice?: number;
    notes?: string;
  }>;
};

export function WatchlistManager() {
  const [watchlists, setWatchlists] = useState<Watchlist[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [filter, setFilter] = useState("");
  const [sort, setSort] = useState<"ticker" | "type">("ticker");
  const [newListName, setNewListName] = useState("Core ideas");
  const [itemDraft, setItemDraft] = useState({ ticker: "", name: "", assetType: "stock", targetPrice: "", notes: "" });
  const [error, setError] = useState<string | null>(null);

  const active = useMemo(() => watchlists.find((list) => list._id === activeId) ?? watchlists[0] ?? null, [activeId, watchlists]);
  const items = useMemo(() => {
    const filtered =
      active?.items.filter(
        (item) =>
          item.ticker.toLowerCase().includes(filter.toLowerCase()) ||
          item.name?.toLowerCase().includes(filter.toLowerCase()) ||
          item.assetType.includes(filter.toLowerCase())
      ) ?? [];

    return [...filtered].sort((a, b) => {
      if (sort === "type") return a.assetType.localeCompare(b.assetType) || a.ticker.localeCompare(b.ticker);
      return a.ticker.localeCompare(b.ticker);
    });
  }, [active, filter, sort]);

  async function load() {
    const response = await fetch("/api/watchlists");
    const json = await response.json();
    if (!response.ok) throw new Error(json.error ?? "Unable to load watchlists.");
    setWatchlists(json.watchlists);
    if (!activeId && json.watchlists[0]) setActiveId(json.watchlists[0]._id);
  }

  useEffect(() => {
    void load().catch((err) => setError(err instanceof Error ? err.message : "Unable to load watchlists."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function createWatchlist(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await fetch("/api/watchlists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newListName })
    });
    setNewListName("");
    await load();
  }

  async function addItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!active) return;

    await fetch(`/api/watchlists/${active._id}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(itemDraft)
    });
    setItemDraft({ ticker: "", name: "", assetType: "stock", targetPrice: "", notes: "" });
    await load();
  }

  async function removeItem(ticker: string) {
    if (!active) return;
    await fetch(`/api/watchlists/${active._id}/items?ticker=${encodeURIComponent(ticker)}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
      <Card className="p-5">
        <h2 className="text-sm font-semibold text-white">Watchlists</h2>
        <form onSubmit={createWatchlist} className="mt-4 flex gap-2">
          <input
            value={newListName}
            onChange={(event) => setNewListName(event.target.value)}
            className="min-w-0 flex-1 rounded-full border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none"
          />
          <Button type="submit" size="sm" title="Create watchlist">
            <Plus className="h-4 w-4" />
          </Button>
        </form>
        <div className="mt-4 space-y-2">
          {watchlists.map((watchlist) => (
            <button
              key={watchlist._id}
              type="button"
              onClick={() => setActiveId(watchlist._id)}
              className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left text-sm text-white transition hover:bg-white/[0.06]"
            >
              <span>{watchlist.name}</span>
              <span className="text-xs text-zinc-500">{watchlist.items.length}</span>
            </button>
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-emerald-200/80">Tracked symbols</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">{active?.name ?? "No watchlist"}</h2>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3 py-2">
            <Filter className="h-4 w-4 text-zinc-500" />
            <input
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder="Filter"
              className="w-36 bg-transparent text-sm text-white outline-none placeholder:text-zinc-600"
            />
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as "ticker" | "type")}
              className="bg-transparent text-sm text-zinc-300 outline-none"
            >
              <option value="ticker">Ticker</option>
              <option value="type">Type</option>
            </select>
          </div>
        </div>

        <form onSubmit={addItem} className="mt-5 grid gap-3 md:grid-cols-[120px_1fr_110px_130px_auto]">
          <input
            value={itemDraft.ticker}
            onChange={(event) => setItemDraft((current) => ({ ...current, ticker: event.target.value }))}
            placeholder="Ticker"
            className="rounded-2xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none"
          />
          <input
            value={itemDraft.name}
            onChange={(event) => setItemDraft((current) => ({ ...current, name: event.target.value }))}
            placeholder="Company or ETF"
            className="rounded-2xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none"
          />
          <select
            value={itemDraft.assetType}
            onChange={(event) => setItemDraft((current) => ({ ...current, assetType: event.target.value }))}
            className="rounded-2xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none"
          >
            <option value="stock">Stock</option>
            <option value="etf">ETF</option>
            <option value="crypto">Crypto</option>
            <option value="other">Other</option>
          </select>
          <input
            value={itemDraft.targetPrice}
            onChange={(event) => setItemDraft((current) => ({ ...current, targetPrice: event.target.value }))}
            placeholder="Target"
            className="rounded-2xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none"
          />
          <Button type="submit" disabled={!active || !itemDraft.ticker.trim()} title="Add symbol">
            <Plus className="h-4 w-4" />
          </Button>
        </form>

        {error ? <p className="mt-3 text-sm text-amber-300">{error}</p> : null}
        <div className="mt-5 overflow-hidden rounded-2xl border border-white/10">
          <div className="grid grid-cols-[1fr_120px_130px_60px] bg-white/[0.04] px-4 py-3 text-xs uppercase tracking-[0.2em] text-zinc-500">
            <span>Symbol</span>
            <span>Type</span>
            <span>Target</span>
            <span />
          </div>
          {items.map((item) => (
            <div key={item._id} className="grid grid-cols-[1fr_120px_130px_60px] items-center border-t border-white/8 px-4 py-3 text-sm">
              <div>
                <p className="font-semibold text-white">{item.ticker}</p>
                <p className="text-xs text-zinc-500">{item.name ?? "Research item"}</p>
              </div>
              <span className="text-zinc-300">{item.assetType.toUpperCase()}</span>
              <span className="text-zinc-300">{item.targetPrice ? `$${item.targetPrice.toFixed(2)}` : "None"}</span>
              <Button type="button" size="sm" variant="ghost" title="Remove" onClick={() => void removeItem(item.ticker)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
