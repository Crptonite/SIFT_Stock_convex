"use client";

import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, Landmark } from "lucide-react";
import { useQuery } from "convex/react";
import { useAuth } from "@clerk/nextjs";
import { api } from "@/convex/_generated/api";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type CashMovement = {
  _id: string;
  type: "deposit" | "withdrawal";
  amount: number;
  status: "pending" | "settled" | "failed";
  reference?: string;
  createdAt: number;
};

function formatDate(timestamp: number) {
  return new Date(timestamp).toLocaleString();
}

export function CashFlowPanel() {
  // Live reactive Convex query, keyed by the signed-in Clerk user.
  const { userId } = useAuth();
  const ledgerData = useQuery(
    api.billing.getCashLedgerByClerkId,
    userId ? { clerkId: userId } : "skip"
  );

  const loading = ledgerData === undefined;
  const balance = ledgerData?.balance ?? 0;
  const movements: CashMovement[] = ledgerData?.movements ?? [];

  return (
    <Card>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Cash operations</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Deposit funds before buying stocks</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-400">
            The account funding path runs through Stripe Checkout, and the cash balance refreshes from Convex after Stripe webhook settlement.
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild variant="secondary">
            <Link href="/settings">
              <ArrowDownLeft className="mr-2 h-4 w-4" />
              Deposit Cash
            </Link>
          </Button>
        </div>
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-[0.7fr_1.3fr]">
        <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-5">
          <div className="flex items-center gap-3">
            <Landmark className="h-5 w-5 text-emerald-300" />
            <div>
              <p className="text-sm font-medium text-white">Available cash</p>
              <p className="text-xs text-zinc-500">Loaded from Convex after webhook settlement</p>
            </div>
          </div>
          <p className="mt-5 text-4xl font-semibold text-white">
            {/* 4. Display the live data stream directly */}
            {loading ? "Loading..." : `$${balance.toFixed(2)}`}
          </p>
          <div className="mt-4 rounded-2xl border border-emerald-300/20 bg-emerald-400/10 p-4 text-sm text-emerald-100">
            Stripe webhook confirmation updates both the payment ledger and the cash balance in Convex.
          </div>
        </div>

        <div className="space-y-3">
          {movements.length === 0 && !loading ? (
            <div className="rounded-[22px] border border-white/8 bg-white/[0.03] px-5 py-5">
              <p className="font-medium text-white">No live cash movements yet</p>
              <p className="mt-2 text-sm leading-6 text-zinc-500">
                Once Stripe confirms a deposit, the webhook creates a payment row and cash movement record that will appear here.
              </p>
            </div>
          ) : null}

          {movements.map((item) => (
            <div key={item._id} className="flex items-center justify-between rounded-[22px] border border-white/8 bg-white/[0.03] px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-black/20">
                  {item.type === "deposit" ? (
                    <ArrowDownLeft className="h-4 w-4 text-emerald-300" />
                  ) : (
                    <ArrowUpRight className="h-4 w-4 text-amber-300" />
                  )}
                </span>
                <div>
                  <p className="font-medium capitalize text-white">{item.type}</p>
                  <p className="text-sm text-zinc-500">
                    {formatDate(item.createdAt)} | {item.status}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium text-white">${item.amount.toFixed(2)}</p>
                <p className="text-xs text-zinc-500">{item.reference ?? "Cash ledger update"}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}