"use client";

import Link from "next/link";
import { ArrowDownLeft, Landmark } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function CashFundingPanel() {
  return (
    <Card>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Cash operations</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Add money before placing new stock buys</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-400">
            Users can fund their account from the profile flow, then use that balance for stock purchases once brokerage execution is available.
          </p>
        </div>
        <Button asChild>
          <Link href="/settings">
            <ArrowDownLeft className="mr-2 h-4 w-4" />
            Deposit Funds
          </Link>
        </Button>
      </div>
      <div className="mt-6 rounded-[24px] border border-white/8 bg-white/[0.03] p-5">
        <div className="flex items-center gap-3">
          <Landmark className="h-5 w-5 text-emerald-300" />
          <div>
            <p className="text-sm font-medium text-white">Account funding</p>
            <p className="text-xs text-zinc-500">Stripe-hosted card entry</p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-6 text-zinc-400">
          This flow sends users to Stripe Checkout for secure card entry. After payment confirmation, your Stripe webhook should record the deposit in Convex and update the cash balance.
        </p>
      </div>
    </Card>
  );
}
