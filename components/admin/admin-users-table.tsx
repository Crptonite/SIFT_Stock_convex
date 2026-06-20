"use client";

import { useState } from "react";
import type { FunctionReturnType } from "convex/server";
import { useMutation, useQuery } from "convex/react";

import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type AdminUser = FunctionReturnType<typeof api.admin.getAllUsers>[number];

function formatCurrency(value: number) {
  return value.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function AdminUserRow({ user }: { user: AdminUser }) {
  const adjustBalance = useMutation(api.admin.adjustUserBalance);
  const resetPlanHistory = useMutation(api.admin.resetUserPlanHistory);

  const [delta, setDelta] = useState("");
  const [pending, setPending] = useState<null | "adjust" | "reset">(null);
  const [error, setError] = useState<string | null>(null);

  async function applyAdjustment(sign: 1 | -1) {
    const magnitude = Number(delta);
    if (!Number.isFinite(magnitude) || magnitude <= 0) {
      setError("Enter a positive amount.");
      return;
    }
    setError(null);
    setPending("adjust");
    try {
      await adjustBalance({ userId: user._id, delta: sign * magnitude });
      setDelta("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Adjustment failed.");
    } finally {
      setPending(null);
    }
  }

  async function resetPlan() {
    setError(null);
    setPending("reset");
    try {
      await resetPlanHistory({ userId: user._id });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed.");
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="rounded-[22px] border border-white/8 bg-white/[0.03] px-5 py-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <p className="truncate font-medium text-white">{user.email}</p>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
            <span className="rounded-full border border-white/10 px-2 py-0.5 uppercase tracking-[0.2em] text-zinc-300">
              {user.role}
            </span>
            <span className="rounded-full border border-emerald-300/20 bg-emerald-400/10 px-2 py-0.5 text-emerald-200">
              {user.plan}
            </span>
            {user.subscriptionStatus ? (
              <span className="text-zinc-500">sub: {user.subscriptionStatus}</span>
            ) : null}
            <span className="text-zinc-500">{user.usedPriceIds.length} price ids used</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="text-right">
            <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Wallet</p>
            <p className="text-lg font-semibold text-white">{formatCurrency(user.walletBalance)}</p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          type="number"
          min="0"
          step="0.01"
          value={delta}
          onChange={(event) => setDelta(event.target.value)}
          placeholder="Amount"
          className="h-10 w-full rounded-full border border-white/12 bg-black/30 px-4 text-sm text-white outline-none focus:border-emerald-300/50 sm:w-36"
        />
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" disabled={pending !== null} onClick={() => applyAdjustment(1)}>
            Add
          </Button>
          <Button size="sm" variant="secondary" disabled={pending !== null} onClick={() => applyAdjustment(-1)}>
            Deduct
          </Button>
          <Button size="sm" variant="ghost" disabled={pending !== null} onClick={resetPlan}>
            {pending === "reset" ? "Resetting…" : "Reset plan history"}
          </Button>
        </div>
      </div>

      {error ? <p className="mt-2 text-xs text-amber-300">{error}</p> : null}
    </div>
  );
}

export function AdminUsersTable() {
  const users = useQuery(api.admin.getAllUsers);

  if (users === undefined) {
    return (
      <Card>
        <p className="text-sm text-zinc-400">Loading users…</p>
      </Card>
    );
  }

  return (
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Accounts</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">All users</h2>
        </div>
        <span className="rounded-full border border-white/10 px-3 py-1 text-sm text-zinc-300">{users.length} total</span>
      </div>

      <div className="mt-6 space-y-3">
        {users.length === 0 ? (
          <p className="text-sm text-zinc-500">No users yet.</p>
        ) : (
          users.map((user) => <AdminUserRow key={user._id} user={user} />)
        )}
      </div>
    </Card>
  );
}
