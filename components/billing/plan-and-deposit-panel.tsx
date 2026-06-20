"use client";

import { Coins, CreditCard, Wallet } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const plans = [
  {
    id: "free",
    name: "Free",
    description: "Search, watchlists, basic dashboard, and stock detail access."
  },
  {
    id: "pro",
    name: "Pro",
    description: "AI quick prompts, semantic suggestions, richer alerts, and premium workflows."
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Team support, advanced monitoring, and higher workflow limits."
  }
];

export function PlanAndDepositPanel() {
  const [depositAmount, setDepositAmount] = useState("100");
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [depositLoading, setDepositLoading] = useState(false);
  const [message, setMessage] = useState("");

  const redirectToCheckout = async (payload: Record<string, unknown>, onStart: () => void, onEnd: () => void) => {
    setMessage("");
    onStart();

    try {
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok || !data.url) {
        throw new Error(data.error ?? "Unable to start checkout.");
      }

      window.location.href = data.url;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to start Stripe checkout.");
      onEnd();
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
      <Card>
        <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Choose plan</p>
        <h2 className="mt-3 text-2xl font-semibold text-white">Let users pick their system tier</h2>
        <div className="mt-5 grid gap-4">
          {plans.map((plan) => (
            <div key={plan.id} className="rounded-[24px] border border-white/8 bg-white/[0.03] p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-lg font-semibold text-white">{plan.name}</p>
                  <p className="mt-2 text-sm leading-6 text-zinc-400">{plan.description}</p>
                </div>
                {plan.id !== "free" ? (
                  <Button
                    onClick={() =>
                      void redirectToCheckout(
                        { type: "plan", plan: plan.id },
                        () => setLoadingPlan(plan.id),
                        () => setLoadingPlan(null)
                      )
                    }
                    disabled={loadingPlan !== null}
                  >
                    <CreditCard className="mr-2 h-4 w-4" />
                    {loadingPlan === plan.id ? "Loading..." : "Choose"}
                  </Button>
                ) : (
                  <span className="rounded-full border border-white/10 px-3 py-2 text-xs text-zinc-400">Current base tier</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Fund account</p>
        <h2 className="mt-3 text-2xl font-semibold text-white">Deposit money to buy stocks</h2>
        <p className="mt-3 text-sm leading-6 text-zinc-400">
          Enter the deposit amount here, then Stripe Checkout securely handles card details on the next step.
        </p>
        <form
          className="mt-5 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void redirectToCheckout(
              { type: "deposit", amount: Number(depositAmount) },
              () => setDepositLoading(true),
              () => setDepositLoading(false)
            );
          }}
        >
          <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-4">
            <label className="text-xs uppercase tracking-[0.2em] text-zinc-500">Deposit amount (USD)</label>
            <input
              value={depositAmount}
              onChange={(event) => setDepositAmount(event.target.value)}
              inputMode="decimal"
              className="mt-3 w-full bg-transparent text-3xl font-semibold text-white outline-none"
            />
          </div>
          <div className="rounded-[24px] border border-emerald-300/20 bg-emerald-400/10 p-4 text-sm leading-6 text-emerald-100">
            Stripe will collect card details securely. Your app should never store raw card numbers or CVC values directly.
          </div>
          <Button type="submit" disabled={depositLoading} className="w-full">
            <Wallet className="mr-2 h-4 w-4" />
            {depositLoading ? "Opening Stripe..." : "Deposit with Stripe"}
          </Button>
        </form>
        {message ? (
          <div className="mt-4 rounded-2xl border border-amber-300/20 bg-amber-400/10 p-4 text-sm text-amber-100">
            {message}
          </div>
        ) : null}
        <div className="mt-4 flex items-center gap-2 text-sm text-zinc-500">
          <Coins className="h-4 w-4" />
          Deposits can later be synced into your Convex cash ledger after webhook confirmation.
        </div>
      </Card>
    </div>
  );
}
