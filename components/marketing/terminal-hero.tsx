"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, Wallet } from "lucide-react";

import { heroMetrics, marketSnapshot } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Pill } from "@/components/ui/pill";

export function TerminalHero() {
  const heroRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();

  const [query, setQuery] = useState("");

  useEffect(() => {
    let mounted = true;

    async function runAnimation() {
      const gsap = (await import("gsap")).default;
      if (!mounted || !heroRef.current) return;

      gsap.fromTo(
        heroRef.current.querySelectorAll("[data-hero-item]"),
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.08,
          ease: "power3.out",
        }
      );
    }

    void runAnimation();

    return () => {
      mounted = false;
    };
  }, []);

  const handleSearch = () => {
    const symbol = query.trim().toUpperCase();

    if (!symbol) return;

    router.push(`/stocks/${encodeURIComponent(symbol)}`);
  };

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden rounded-[36px] border border-white/10 bg-zinc-950 px-6 py-8 lg:px-10 lg:py-12"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.16),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(34,197,94,0.12),transparent_26%)]" />

      <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <Pill active>AI Investment Intelligence Terminal</Pill>

          <div data-hero-item>
            <h1 className="max-w-4xl text-5xl font-semibold tracking-tight text-white lg:text-7xl">
              Calm signal for fast markets.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-zinc-400 lg:text-lg">
              SIFT blends live market context, portfolio intelligence,
              deposits, withdrawals, and AI-guided equity research into one
              premium trade-style workspace.
            </p>
          </div>

          <div data-hero-item className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/dashboard">
                Launch Dashboard
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>

            <Button asChild variant="secondary" size="lg">
              <Link href="/portfolio">
                Explore Portfolio
                <Wallet className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div
            data-hero-item
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            {heroMetrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4"
              >
                <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">
                  {metric.label}
                </p>

                <p className="mt-3 text-2xl font-semibold text-white">
                  {metric.value}
                </p>

                <p
                  className={`mt-2 text-sm ${
                    metric.tone === "positive"
                      ? "text-emerald-300"
                      : metric.tone === "negative"
                      ? "text-amber-300"
                      : "text-zinc-400"
                  }`}
                >
                  {metric.change}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div
          data-hero-item
          className="rounded-[32px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.02))] p-5"
        >
          <div className="rounded-[24px] border border-white/10 bg-black/30 p-4">
            {/* Search Bar */}
            <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-3">
              <Search className="h-5 w-5 text-zinc-400" />

              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSearch();
                  }
                }}
                placeholder="Search stocks (e.g. AAPL, NVDA, TSLA, DBS, D05.SI)"
                className="flex-1 bg-transparent text-sm text-white placeholder:text-zinc-500 outline-none"
              />

              <Button size="sm" onClick={handleSearch}>
                Search
              </Button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {[
                "AAPL",
                "NVDA",
                "MSFT",
                "TSLA",
                "AMZN",
                "GOOGL",
                "META",
              ].map((stock) => (
                <button
                  key={stock}
                  onClick={() => router.push(`/stocks/${stock}`)}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300 transition hover:bg-emerald-500/20 hover:text-white"
                >
                  {stock}
                </button>
              ))}
            </div>

            <div className="mt-6 grid gap-3">
              {marketSnapshot.map((item) => (
                <div
                  key={item.symbol}
                  className="flex items-center justify-between rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-4"
                >
                  <div>
                    <p className="text-sm font-medium text-white">
                      {item.symbol}
                    </p>

                    <p className="text-xs text-zinc-500">
                      Live market snapshot
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-semibold text-white">
                      {item.price}
                    </p>

                    <p
                      className={`text-xs ${
                        item.change.startsWith("+")
                          ? "text-emerald-300"
                          : "text-red-300"
                      }`}
                    >
                      {item.change}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}