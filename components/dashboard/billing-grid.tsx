"use client";

import { CheckCircle2, Coins, CreditCard, ReceiptText } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type AccountSummary = {
  user: {
    plan: "free" | "pro" | "enterprise";
    role: "user" | "pro" | "admin";
    email: string;
    username: string | null;
  } | null;
};

export function BillingGrid() {
  const [summary, setSummary] = useState<AccountSummary["user"] | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const response = await fetch("/api/account/summary", {
          cache: "no-store"
        });
        const data = await response.json();

        if (active) {
          setSummary(data.user ?? null);
        }
      } catch {
        if (active) {
          setSummary(null);
        }
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, []);

  const currentPlan = summary?.plan ?? "free";
  const currentRole = summary?.role ?? "user";
  const heading =
    currentPlan === "enterprise" ? "Enterprise active" : currentPlan === "pro" ? "Pro active" : "Base tier";

  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <Card>
        <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Current plan</p>
        <h2 className="mt-3 text-3xl font-semibold text-white">{heading}</h2>
        <p className="mt-3 text-sm leading-6 text-zinc-400">
          Current role: {currentRole}. Current plan in Convex: {currentPlan}.
        </p>
        <div className="mt-6 space-y-3">
          {[
            "Clerk-authenticated billing access",
            "Stripe subscription lifecycle",
            "Webhook sync to Convex subscriptions table",
            "Usage credit top-ups for AI workloads"
          ].map((item) => (
            <div key={item} className="flex items-center gap-3 text-sm text-zinc-300">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              <span>{item}</span>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button>
            <CreditCard className="mr-2 h-4 w-4" />
            Manage Subscription
          </Button>
          <Button variant="secondary">
            <Coins className="mr-2 h-4 w-4" />
            Buy Credits
          </Button>
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <ReceiptText className="h-5 w-5 text-emerald-300" />
          <h3 className="mt-4 text-xl font-semibold text-white">Invoices</h3>
          <p className="mt-3 text-sm leading-6 text-zinc-400">Surface paid invoices, failed payments, and customer billing history from Stripe.</p>
        </Card>
        <Card>
          <Coins className="h-5 w-5 text-emerald-300" />
          <h3 className="mt-4 text-xl font-semibold text-white">API usage</h3>
          <p className="mt-3 text-sm leading-6 text-zinc-400">Track OpenAI usage, premium data consumption, and remaining credits from Convex usage logs.</p>
        </Card>
        <Card className="md:col-span-2">
          <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Stripe flow</p>
          <p className="mt-4 text-sm leading-7 text-zinc-400">
            User to Next.js checkout, then Stripe, then webhook, then Convex sync. Secrets stay server-side and plan state stays application-owned.
          </p>
        </Card>
      </div>
    </div>
  );
}
