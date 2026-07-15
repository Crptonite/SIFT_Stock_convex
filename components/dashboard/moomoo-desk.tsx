"use client";

import { useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import {
  Activity,
  ArrowDownCircle,
  ArrowUpCircle,
  CheckCircle2,
  Clock,
  Radio,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  Trash2,
  WifiOff,
  XCircle
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// ── Types ─────────────────────────────────────────────────────────────────────

type OpenDStatus = {
  reachable: boolean;
  latencyMs: number | null;
  host: string;
  port: number;
  environment: string;
  checkedAt: number;
} | null;

type QuoteData = {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
};

// ── Input styles ───────────────────────────────────────────────────────────────

const inputCls =
  "w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-emerald-300/40 focus:outline-none focus:ring-1 focus:ring-emerald-300/10 transition";

const selectCls =
  "rounded-2xl border border-white/10 bg-zinc-900 px-3 py-2.5 text-sm text-white focus:border-emerald-300/40 focus:outline-none transition";

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmt(n: number, decimals = 2) {
  return n.toFixed(decimals);
}

function fmtTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

// ── Component ─────────────────────────────────────────────────────────────────

export function MoomooDesk() {
  const { user } = useUser();
  const clerkId = user?.id ?? "";

  // ── Convex live data ──
  const connection = useQuery(
    api.moomoo.getBrokerConnectionByClerkId,
    clerkId ? { clerkId } : "skip"
  );
  const orders = useQuery(
    api.moomoo.getBrokerOrdersByClerkId,
    clerkId ? { clerkId } : "skip"
  );
  const subscriptions = useQuery(
    api.moomoo.getBrokerSubscriptionsByClerkId,
    clerkId ? { clerkId } : "skip"
  );

  // ── Convex mutations ──
  const upsertConnection = useMutation(api.moomoo.upsertBrokerConnectionByClerkId);
  const upsertSub = useMutation(api.moomoo.upsertBrokerSubscriptionByClerkId);

  // ── Connection state ──
  const [openDStatus, setOpenDStatus] = useState<OpenDStatus>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [configHost, setConfigHost] = useState("127.0.0.1");
  const [configPort, setConfigPort] = useState("11111");
  const [configEnv, setConfigEnv] = useState<"SIMULATE" | "REAL">("SIMULATE");
  const [saveLoading, setSaveLoading] = useState(false);

  // ── Quote state ──
  const [quoteSymbol, setQuoteSymbol] = useState("");
  const [quoteData, setQuoteData] = useState<QuoteData | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState("");

  // ── Order state ──
  const [orderSymbol, setOrderSymbol] = useState("");
  const [orderSide, setOrderSide] = useState<"BUY" | "SELL">("BUY");
  const [orderQty, setOrderQty] = useState("");
  const [orderType, setOrderType] = useState<"MARKET" | "LIMIT">("MARKET");
  const [orderPrice, setOrderPrice] = useState("");
  const [orderLoading, setOrderLoading] = useState(false);
  const [orderResult, setOrderResult] = useState<{ ok: boolean; message: string } | null>(null);

  // ── Subscription state ──
  const [subSymbol, setSubSymbol] = useState("");
  const [subDataType, setSubDataType] = useState("QUOTE");
  const [subLoading, setSubLoading] = useState(false);

  // Sync config from saved connection
  useEffect(() => {
    if (connection) {
      setConfigHost(connection.host);
      setConfigPort(String(connection.port));
      setConfigEnv(connection.environment);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connection?._id]);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const checkStatus = useCallback(async () => {
    if (!clerkId) return;
    setStatusLoading(true);
    try {
      const res = await fetch(
        `/api/moomoo/status?host=${encodeURIComponent(configHost)}&port=${encodeURIComponent(configPort)}`
      );
      const data = await res.json();
      setOpenDStatus(data);
    } catch {
      setOpenDStatus({
        reachable: false,
        latencyMs: null,
        host: configHost,
        port: Number(configPort),
        environment: configEnv,
        checkedAt: Date.now()
      });
    } finally {
      setStatusLoading(false);
    }
  }, [clerkId, configHost, configPort, configEnv]);

  // Auto-check once when connection config loads from Convex
  useEffect(() => {
    if (clerkId && connection != null) {
      checkStatus();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clerkId, connection?._id]);

  const saveAndConnect = async () => {
    if (!clerkId) return;
    setSaveLoading(true);
    try {
      await upsertConnection({
        clerkId,
        host: configHost,
        port: Number(configPort),
        environment: configEnv,
        active: true
      });
      await checkStatus();
    } finally {
      setSaveLoading(false);
    }
  };

  const fetchQuote = async (sym?: string) => {
    const symbol = (sym ?? quoteSymbol).trim().toUpperCase();
    if (!symbol) return;
    setQuoteLoading(true);
    setQuoteError("");
    try {
      const res = await fetch(`/api/moomoo/quote?symbol=${symbol}`);
      const data = await res.json();
      if (!res.ok || data.error) {
        setQuoteError(data.error ?? "Failed to fetch quote");
        setQuoteData(null);
      } else {
        setQuoteData(data);
      }
    } catch {
      setQuoteError("Network error");
    } finally {
      setQuoteLoading(false);
    }
  };

  const fillOrderFromQuote = (side: "BUY" | "SELL") => {
    if (!quoteData) return;
    setOrderSymbol(quoteData.symbol);
    setOrderSide(side);
    setOrderType("LIMIT");
    setOrderPrice(fmt(quoteData.price));
  };

  const addToWatchFromQuote = async () => {
    if (!quoteData || !clerkId) return;
    await fetch("/api/moomoo/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ symbol: quoteData.symbol, dataType: "QUOTE", active: true })
    });
  };

  const placeOrder = async () => {
    if (!orderSymbol.trim() || !orderQty || Number(orderQty) <= 0) return;
    setOrderLoading(true);
    setOrderResult(null);
    try {
      const res = await fetch("/api/moomoo/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symbol: orderSymbol.trim().toUpperCase(),
          side: orderSide,
          quantity: Number(orderQty),
          orderType,
          price: orderType === "LIMIT" && orderPrice ? Number(orderPrice) : undefined
        })
      });
      const data = await res.json();
      setOrderResult({ ok: !!data.ok, message: data.message ?? data.error ?? "Unknown response" });
      if (data.ok) {
        setOrderSymbol("");
        setOrderQty("");
        setOrderPrice("");
      }
    } catch {
      setOrderResult({ ok: false, message: "Network error" });
    } finally {
      setOrderLoading(false);
    }
  };

  const addSubscription = async () => {
    const sym = subSymbol.trim().toUpperCase();
    if (!sym || !clerkId) return;
    setSubLoading(true);
    try {
      await fetch("/api/moomoo/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol: sym, dataType: subDataType, active: true })
      });
      setSubSymbol("");
    } finally {
      setSubLoading(false);
    }
  };

  const removeSubscription = async (symbol: string, dataType: string) => {
    if (!clerkId) return;
    await upsertSub({ clerkId, symbol, dataType, active: false });
  };

  // ── Derived ────────────────────────────────────────────────────────────────

  const isReachable = openDStatus?.reachable === true;
  const activeSubscriptions = subscriptions?.filter((s) => s.active) ?? [];
  const isPositive = quoteData ? quoteData.change >= 0 : null;
  const canPlaceOrder =
    orderSymbol.trim().length > 0 &&
    Number(orderQty) > 0 &&
    (orderType === "MARKET" || Number(orderPrice) > 0);

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-4">

      {/* ── Status Bar ────────────────────────────────────────────────────── */}
      <Card className="bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.10),transparent_30%)]">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">

          {/* Left: status indicator */}
          <div className="flex items-center gap-4">
            <div className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border",
              openDStatus === null
                ? "border-zinc-700 bg-zinc-800/60"
                : isReachable
                  ? "border-emerald-300/30 bg-emerald-400/10"
                  : "border-red-400/30 bg-red-400/10"
            )}>
              {openDStatus === null ? (
                <Activity className="h-4 w-4 text-zinc-500" />
              ) : isReachable ? (
                <Activity className="h-4 w-4 text-emerald-300" />
              ) : (
                <WifiOff className="h-4 w-4 text-red-400" />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-white">
                <span>OpenD Gateway</span>
                {openDStatus && (
                  <span className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-medium tracking-wider uppercase",
                    isReachable ? "bg-emerald-400/12 text-emerald-300" : "bg-red-400/12 text-red-400"
                  )}>
                    {isReachable ? `● Online ${openDStatus.latencyMs}ms` : "● Offline"}
                  </span>
                )}
                <span className={cn(
                  "rounded-full px-2 py-0.5 text-[10px] font-medium tracking-wider uppercase border",
                  configEnv === "SIMULATE"
                    ? "border-amber-400/20 bg-amber-400/12 text-amber-300"
                    : "border-red-400/20 bg-red-400/15 text-red-400"
                )}>
                  {configEnv}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-zinc-500">
                {openDStatus
                  ? `${openDStatus.host}:${openDStatus.port} · checked ${fmtTime(openDStatus.checkedAt)}`
                  : "Not checked yet"}
              </p>
            </div>
          </div>

          {/* Right: config + actions */}
          <div className="flex flex-wrap items-center gap-2">
            <input
              className="w-36 rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-emerald-300/40 focus:outline-none"
              placeholder="Host"
              value={configHost}
              onChange={(e) => setConfigHost(e.target.value)}
            />
            <input
              className="w-24 rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-emerald-300/40 focus:outline-none"
              placeholder="Port"
              value={configPort}
              onChange={(e) => setConfigPort(e.target.value)}
            />
            <select
              className={selectCls}
              value={configEnv}
              onChange={(e) => setConfigEnv(e.target.value as "SIMULATE" | "REAL")}
            >
              <option value="SIMULATE">SIMULATE</option>
              <option value="REAL">REAL</option>
            </select>
            <Button size="sm" variant="secondary" onClick={checkStatus} disabled={statusLoading}>
              {statusLoading ? (
                <RefreshCw className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <Activity className="mr-1.5 h-3.5 w-3.5" />
              )}
              Check OpenD
            </Button>
            <Button size="sm" onClick={saveAndConnect} disabled={saveLoading}>
              {saveLoading ? "Saving…" : "Save & Connect"}
            </Button>
          </div>
        </div>
      </Card>

      {/* ── Offline setup guide ───────────────────────────────────────────── */}
      {openDStatus && !isReachable && (
        <Card className="border-amber-400/20 bg-amber-400/5">
          <div className="flex gap-4">
            <WifiOff className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
            <div className="space-y-2">
              <p className="text-sm font-medium text-amber-300">OpenD gateway is not running</p>
              <p className="text-xs text-zinc-400 leading-5">
                SIFT connects to <strong className="text-zinc-200">Moomoo OpenD</strong> — a local server that must be installed and running on your machine.
              </p>
              <ol className="text-xs text-zinc-400 space-y-1 list-decimal list-inside leading-5">
                <li>Download <a href="https://www.moomoo.com/openapi" target="_blank" rel="noopener noreferrer" className="text-emerald-400 underline underline-offset-2">OpenD from moomoo.com/openapi</a></li>
                <li>Install and launch it — it starts on <code className="text-zinc-300 bg-white/8 px-1 rounded">127.0.0.1:11111</code> by default</li>
                <li>Log in with your Moomoo account inside OpenD</li>
                <li>Click <strong className="text-zinc-200">Check OpenD</strong> above — status will flip to Online</li>
              </ol>
              <p className="text-xs text-zinc-500">
                <strong className="text-amber-300">SIMULATE</strong> mode uses paper trading — no real money, but OpenD still needs to be running.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* ── Quote + Order row ──────────────────────────────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-2">

        {/* Quote Panel */}
        <Card>
          <div className="mb-4 flex items-center gap-2.5">
            <TrendingUp className="h-4 w-4 text-emerald-300" />
            <h3 className="text-sm font-semibold uppercase tracking-[0.25em] text-zinc-300">Live Quote</h3>
          </div>

          <div className="flex gap-2">
            <input
              className={inputCls}
              placeholder="Symbol — e.g. AAPL"
              value={quoteSymbol}
              onChange={(e) => setQuoteSymbol(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === "Enter" && fetchQuote()}
            />
            <Button size="sm" onClick={() => fetchQuote()} disabled={quoteLoading || !quoteSymbol.trim()}>
              {quoteLoading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : "Fetch"}
            </Button>
          </div>

          {quoteError && (
            <div className="mt-3 flex items-center gap-2 rounded-2xl border border-red-400/20 bg-red-400/8 px-4 py-3 text-sm text-red-400">
              <XCircle className="h-4 w-4 shrink-0" /> {quoteError}
            </div>
          )}

          {quoteData && (
            <div className="mt-4 space-y-4">
              <div>
                <div className="text-xs uppercase tracking-widest text-zinc-500">{quoteData.symbol}</div>
                <div className="mt-1 text-3xl font-bold text-white">${fmt(quoteData.price)}</div>
                <div className={cn(
                  "mt-1 flex items-center gap-1.5 text-sm font-medium",
                  isPositive ? "text-emerald-400" : "text-red-400"
                )}>
                  {isPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                  {isPositive ? "+" : ""}{fmt(quoteData.change)} ({isPositive ? "+" : ""}{fmt(quoteData.changePercent)}%)
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {(
                  [
                    ["High", `$${fmt(quoteData.high)}`],
                    ["Low", `$${fmt(quoteData.low)}`],
                    ["Open", `$${fmt(quoteData.open)}`],
                    ["Prev Close", `$${fmt(quoteData.previousClose)}`]
                  ] as [string, string][]
                ).map(([label, value]) => (
                  <div key={label} className="rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2">
                    <div className="text-zinc-500">{label}</div>
                    <div className="font-medium text-zinc-200">{value}</div>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="flex-1 bg-emerald-600 text-white hover:bg-emerald-500"
                  onClick={() => fillOrderFromQuote("BUY")}
                >
                  <ArrowUpCircle className="mr-1.5 h-3.5 w-3.5" /> Buy
                </Button>
                <Button
                  size="sm"
                  className="flex-1 bg-red-600/80 text-white hover:bg-red-600"
                  onClick={() => fillOrderFromQuote("SELL")}
                >
                  <ArrowDownCircle className="mr-1.5 h-3.5 w-3.5" /> Sell
                </Button>
                <Button size="sm" variant="ghost" onClick={addToWatchFromQuote} title="Subscribe & watch">
                  <Radio className="mr-1 h-3.5 w-3.5" /> Watch
                </Button>
              </div>
            </div>
          )}

          {!quoteData && !quoteError && !quoteLoading && (
            <div className="mt-6 flex flex-col items-center gap-2 py-6 text-center">
              <TrendingUp className="h-8 w-8 text-zinc-700" />
              <p className="text-sm text-zinc-500">Enter a symbol and press Fetch</p>
            </div>
          )}
        </Card>

        {/* Order Ticket */}
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 text-sky-300" />
              <h3 className="text-sm font-semibold uppercase tracking-[0.25em] text-zinc-300">Order Ticket</h3>
            </div>
            <span className={cn(
              "rounded-full border px-3 py-0.5 text-[10px] font-medium tracking-wider uppercase",
              configEnv === "SIMULATE"
                ? "border-amber-400/20 bg-amber-400/12 text-amber-300"
                : "border-red-400/20 bg-red-400/12 text-red-400"
            )}>
              {configEnv}
            </span>
          </div>

          <div className="space-y-3">
            {/* Symbol */}
            <div>
              <label className="mb-1.5 block text-xs text-zinc-500">Symbol</label>
              <input
                className={inputCls}
                placeholder="AAPL"
                value={orderSymbol}
                onChange={(e) => setOrderSymbol(e.target.value.toUpperCase())}
              />
            </div>

            {/* Side */}
            <div>
              <label className="mb-1.5 block text-xs text-zinc-500">Side</label>
              <div className="flex gap-2">
                {(["BUY", "SELL"] as const).map((side) => (
                  <button
                    key={side}
                    className={cn(
                      "flex flex-1 items-center justify-center gap-1.5 rounded-2xl border py-2.5 text-sm font-medium transition",
                      orderSide === side
                        ? side === "BUY"
                          ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-300"
                          : "border-red-400/30 bg-red-500/15 text-red-400"
                        : "border-white/8 bg-white/[0.03] text-zinc-500 hover:text-zinc-300"
                    )}
                    onClick={() => setOrderSide(side)}
                  >
                    {side === "BUY"
                      ? <ArrowUpCircle className="h-4 w-4" />
                      : <ArrowDownCircle className="h-4 w-4" />}
                    {side}
                  </button>
                ))}
              </div>
            </div>

            {/* Qty + Type */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1.5 block text-xs text-zinc-500">Quantity</label>
                <input
                  className={inputCls}
                  type="number"
                  placeholder="100"
                  min="1"
                  value={orderQty}
                  onChange={(e) => setOrderQty(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-zinc-500">Order Type</label>
                <select
                  className={cn(selectCls, "w-full")}
                  value={orderType}
                  onChange={(e) => setOrderType(e.target.value as "MARKET" | "LIMIT")}
                >
                  <option value="MARKET">MARKET</option>
                  <option value="LIMIT">LIMIT</option>
                </select>
              </div>
            </div>

            {/* Limit price */}
            {orderType === "LIMIT" && (
              <div>
                <label className="mb-1.5 block text-xs text-zinc-500">Limit Price ($)</label>
                <input
                  className={inputCls}
                  type="number"
                  placeholder="0.00"
                  min="0.01"
                  step="0.01"
                  value={orderPrice}
                  onChange={(e) => setOrderPrice(e.target.value)}
                />
              </div>
            )}

            {/* Submit */}
            <Button
              className={cn(
                "w-full text-white",
                orderSide === "BUY"
                  ? "bg-emerald-600 hover:bg-emerald-500"
                  : "bg-red-600/80 hover:bg-red-600"
              )}
              onClick={placeOrder}
              disabled={orderLoading || !canPlaceOrder}
            >
              {orderLoading ? (
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              ) : orderSide === "BUY" ? (
                <ArrowUpCircle className="mr-2 h-4 w-4" />
              ) : (
                <ArrowDownCircle className="mr-2 h-4 w-4" />
              )}
              {orderLoading ? "Placing…" : `Place ${configEnv} ${orderSide}`}
            </Button>

            {orderResult && (
              <div className={cn(
                "flex items-start gap-2 rounded-2xl border px-4 py-3 text-sm",
                orderResult.ok
                  ? "border-emerald-400/20 bg-emerald-400/8 text-emerald-300"
                  : "border-red-400/20 bg-red-400/8 text-red-400"
              )}>
                {orderResult.ok
                  ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  : <XCircle className="mt-0.5 h-4 w-4 shrink-0" />}
                {orderResult.message}
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* ── Subscriptions + Order History row ────────────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-2">

        {/* Subscriptions */}
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Radio className="h-4 w-4 text-sky-300" />
              <h3 className="text-sm font-semibold uppercase tracking-[0.25em] text-zinc-300">Push Subscriptions</h3>
            </div>
            {activeSubscriptions.length > 0 && (
              <span className="rounded-full border border-sky-300/20 bg-sky-400/12 px-2.5 py-0.5 text-xs text-sky-300">
                {activeSubscriptions.length} active
              </span>
            )}
          </div>

          {/* Add form */}
          <div className="mb-4 flex gap-2">
            <input
              className={cn(inputCls, "flex-1")}
              placeholder="Symbol"
              value={subSymbol}
              onChange={(e) => setSubSymbol(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === "Enter" && addSubscription()}
            />
            <select
              className={selectCls}
              value={subDataType}
              onChange={(e) => setSubDataType(e.target.value)}
            >
              <option value="QUOTE">QUOTE</option>
              <option value="KLINE">KLINE</option>
              <option value="TICKER">TICKER</option>
              <option value="ORDER_BOOK">ORDER_BOOK</option>
            </select>
            <Button size="sm" onClick={addSubscription} disabled={subLoading || !subSymbol.trim()}>
              {subLoading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : "+ Sub"}
            </Button>
          </div>

          {subscriptions === undefined ? (
            <div className="py-4 text-center text-sm text-zinc-600">Loading…</div>
          ) : subscriptions.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <Radio className="h-7 w-7 text-zinc-700" />
              <p className="text-sm text-zinc-500">No subscriptions yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {subscriptions.map((sub) => (
                <div
                  key={sub._id}
                  className={cn(
                    "flex items-center justify-between rounded-2xl border px-4 py-3",
                    sub.active ? "border-white/8 bg-white/[0.03]" : "border-white/4 bg-white/[0.01] opacity-40"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className={cn("h-2 w-2 rounded-full", sub.active ? "bg-emerald-400" : "bg-zinc-600")} />
                    <span className="text-sm font-medium text-white">{sub.symbol}</span>
                    <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] uppercase tracking-wider text-zinc-400">
                      {sub.dataType}
                    </span>
                  </div>
                  {sub.active && (
                    <button
                      className="rounded-xl p-1.5 text-zinc-600 transition hover:bg-white/5 hover:text-red-400"
                      onClick={() => removeSubscription(sub.symbol, sub.dataType)}
                      title="Remove"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Order History */}
        <Card>
          <div className="mb-4 flex items-center gap-2.5">
            <Clock className="h-4 w-4 text-zinc-400" />
            <h3 className="text-sm font-semibold uppercase tracking-[0.25em] text-zinc-300">Order History</h3>
          </div>

          {orders === undefined ? (
            <div className="py-4 text-center text-sm text-zinc-600">Loading…</div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <Clock className="h-7 w-7 text-zinc-700" />
              <p className="text-sm text-zinc-500">No orders placed yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-white/8 uppercase tracking-wider text-zinc-500">
                    <th className="pb-2 text-left font-medium">Time</th>
                    <th className="pb-2 text-left font-medium">Sym</th>
                    <th className="pb-2 text-left font-medium">Side</th>
                    <th className="pb-2 text-right font-medium">Qty</th>
                    <th className="pb-2 text-right font-medium">Price</th>
                    <th className="pb-2 text-right font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {orders.map((order) => (
                    <tr key={order._id}>
                      <td className="py-2.5 text-zinc-500">{fmtTime(order.createdAt)}</td>
                      <td className="py-2.5 font-medium text-white">{order.symbol}</td>
                      <td className="py-2.5">
                        <span className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider",
                          order.side === "BUY"
                            ? "bg-emerald-400/12 text-emerald-300"
                            : "bg-red-400/12 text-red-400"
                        )}>
                          {order.side}
                        </span>
                      </td>
                      <td className="py-2.5 text-right text-zinc-300">{order.quantity}</td>
                      <td className="py-2.5 text-right text-zinc-300">
                        {"price" in order && (order as any).price
                          ? `$${fmt((order as any).price)}`
                          : order.orderType}
                      </td>
                      <td className="py-2.5 text-right">
                        <span className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-medium uppercase",
                          order.status === "FILLED"
                            ? "bg-emerald-400/12 text-emerald-300"
                            : order.status === "FAILED"
                              ? "bg-red-400/12 text-red-400"
                              : "bg-amber-400/12 text-amber-300"
                        )}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
