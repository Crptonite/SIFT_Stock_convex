"use client";

import Link from "next/link";
import { Bot, Radar, ShieldCheck, Wallet } from "lucide-react";
import { useEffect, useState } from "react";

import { QuickPromptPanel } from "@/components/ai/quick-prompt-panel";
import { Card } from "@/components/ui/card";
import { Pill } from "@/components/ui/pill";

const defaultSymbols = ["AAPL", "MSFT", "NVDA", "TSLA"];

type QuoteCard = {
  symbol: string;
  current: number | null;
  percentChange: number | null;
};

export function OverviewGrid() {
  const [quotes, setQuotes] = useState<QuoteCard[]>([]);

  useEffect(() => {
    let active = true;

    async function loadQuotes() {
      const data = await Promise.all(
        defaultSymbols.map(async (symbol) => {
          try {
            const response = await fetch(`/api/market/quote?symbol=${symbol}`);
            const json = await response.json();

            return {
              symbol,
              current: json?.data?.current ?? null,
              percentChange: json?.data?.percentChange ?? null
            };
          } catch {
            return { symbol, current: null, percentChange: null };
          }
        })
      );

      if (active) {
        setQuotes(data);
      }
    }

    void loadQuotes();
    const interval = setInterval(loadQuotes, 30000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {quotes.map((quote) => (
            <Card key={quote.symbol} className="p-5">
              <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">{quote.symbol}</p>
              <p className="mt-4 text-3xl font-semibold text-white">
                {quote.current !== null ? `$${quote.current.toFixed(2)}` : "--"}
              </p>
              <p className={`mt-2 text-sm ${quote.percentChange !== null && quote.percentChange >= 0 ? "text-emerald-300" : "text-amber-300"}`}>
                {quote.percentChange !== null ? `${quote.percentChange.toFixed(2)}% today` : "Live quote unavailable"}
              </p>
            </Card>
          ))}
        </div>

        <Card className="overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-white/8 px-6 py-5">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Portfolio board</p>
              <h2 className="mt-2 text-xl font-semibold text-white">Ready for live holdings and funded cash</h2>
            </div>
            <Pill active>Real market inputs</Pill>
          </div>
          <div className="px-6 py-8">
            <p className="text-sm leading-7 text-zinc-400">
              Mock portfolio rows have been removed. The next data source for this board should come from Convex portfolios and confirmed Stripe-funded cash balances.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/settings" className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white transition hover:bg-white/[0.08]">
                Add deposit
              </Link>
              <Link href="/billing" className="rounded-full border border-emerald-300/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100 transition hover:bg-emerald-400/15">
                Choose plan
              </Link>
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Cash desk</p>
              <h2 className="mt-2 text-xl font-semibold text-white">Funding workflow</h2>
            </div>
            <Wallet className="h-5 w-5 text-emerald-200" />
          </div>
          <p className="mt-5 text-sm leading-7 text-zinc-400">
            Users can deposit from the profile settings area through Stripe Checkout, then use that funded balance for stock-buy flows once brokerage execution is connected.
          </p>
        </Card>

        <QuickPromptPanel symbol="AAPL" />

        <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-1">
          <Card className="flex items-center gap-3 p-5">
            <Radar className="h-5 w-5 text-emerald-300" />
            <div>
              <p className="text-sm font-medium text-white">Live alert-ready</p>
              <p className="text-xs text-zinc-500">Quotes and charts now have real backend paths.</p>
            </div>
          </Card>
          <Card className="flex items-center gap-3 p-5">
            <ShieldCheck className="h-5 w-5 text-sky-300" />
            <div>
              <p className="text-sm font-medium text-white">Stripe secured</p>
              <p className="text-xs text-zinc-500">Secret keys stay server-side during checkout creation.</p>
            </div>
          </Card>
          <Card className="flex items-center gap-3 p-5">
            <Bot className="h-5 w-5 text-emerald-300" />
            <div>
              <p className="text-sm font-medium text-white">AI quick prompts live</p>
              <p className="text-xs text-zinc-500">Fast answer and suggestion mode now route through OpenRouter.</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
