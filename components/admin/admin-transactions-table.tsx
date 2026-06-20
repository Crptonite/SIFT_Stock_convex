"use client";

import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { useQuery } from "convex/react";

import { api } from "@/convex/_generated/api";
import { Card } from "@/components/ui/card";

function formatCurrency(value: number) {
  return value.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function formatDate(timestamp: number) {
  return new Date(timestamp).toLocaleString();
}

export function AdminTransactionsTable() {
  const transactions = useQuery(api.admin.getAllTransactions);

  if (transactions === undefined) {
    return (
      <Card>
        <p className="text-sm text-zinc-400">Loading transactions…</p>
      </Card>
    );
  }

  return (
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Ledger</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">All trades</h2>
        </div>
        <span className="rounded-full border border-white/10 px-3 py-1 text-sm text-zinc-300">
          {transactions.length} total
        </span>
      </div>

      <div className="mt-6 space-y-3">
        {transactions.length === 0 ? (
          <p className="text-sm text-zinc-500">No trades recorded yet.</p>
        ) : (
          transactions.map((tx) => {
            const isBuy = tx.side === "BUY";
            return (
              <div
                key={tx._id}
                className="flex items-center justify-between rounded-[22px] border border-white/8 bg-white/[0.03] px-5 py-4"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-black/20">
                    {isBuy ? (
                      <ArrowDownLeft className="h-4 w-4 text-emerald-300" />
        ) : (
                      <ArrowUpRight className="h-4 w-4 text-amber-300" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="font-medium text-white">
                      {tx.side} {tx.qty} {tx.symbol}
                      <span className="ml-2 text-xs text-zinc-500">{tx.market}</span>
                    </p>
                    <p className="truncate text-sm text-zinc-500">
                      {tx.email} · {formatDate(tx.timestamp)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-white">{formatCurrency(tx.total)}</p>
                  <p className="text-xs text-zinc-500">@ {formatCurrency(tx.price)}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
}
