"use client";

import { useQuery } from "convex/react";

import { api } from "@/convex/_generated/api";
import { Card } from "@/components/ui/card";

function formatCurrency(value: number) {
  return value.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export function AdminOverview() {
  const users = useQuery(api.admin.getAllUsers);
  const transactions = useQuery(api.admin.getAllTransactions);

  const loading = users === undefined || transactions === undefined;

  const totalUsers = users?.length ?? 0;
  const paidUsers = users?.filter((user) => user.plan !== "free").length ?? 0;
  const totalWallet = users?.reduce((sum, user) => sum + user.walletBalance, 0) ?? 0;
  const tradeVolume = transactions?.reduce((sum, tx) => sum + tx.total, 0) ?? 0;

  const stats = [
    { label: "Total users", value: loading ? "—" : String(totalUsers) },
    { label: "Paid plans", value: loading ? "—" : String(paidUsers) },
    { label: "Wallet float", value: loading ? "—" : formatCurrency(totalWallet) },
    { label: "Trade volume", value: loading ? "—" : formatCurrency(tradeVolume) }
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">{stat.label}</p>
          <p className="mt-4 text-3xl font-semibold text-white">{stat.value}</p>
        </Card>
      ))}
    </div>
  );
}
