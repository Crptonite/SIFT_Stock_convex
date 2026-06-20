"use client";

import { useState } from "react";
import { CheckCircle2, Info, X } from "lucide-react";

type DepositStatus = "success" | "cancelled";

const COPY: Record<DepositStatus, { title: string; body: string }> = {
  success: {
    title: "Deposit received",
    body: "Stripe confirmed your payment. Your available cash updates automatically once the webhook settles — usually within a few seconds."
  },
  cancelled: {
    title: "Deposit cancelled",
    body: "No charge was made. You can restart the funding flow whenever you're ready."
  }
};

export function DepositStatusBanner({ status }: { status?: string }) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || (status !== "success" && status !== "cancelled")) {
    return null;
  }

  const isSuccess = status === "success";
  const { title, body } = COPY[status as DepositStatus];

  return (
    <div
      className={
        isSuccess
          ? "flex items-start gap-4 rounded-[24px] border border-emerald-300/30 bg-emerald-400/10 px-5 py-4"
          : "flex items-start gap-4 rounded-[24px] border border-amber-300/30 bg-amber-400/10 px-5 py-4"
      }
    >
      <span className="mt-0.5">
        {isSuccess ? (
          <CheckCircle2 className="h-5 w-5 text-emerald-300" />
        ) : (
          <Info className="h-5 w-5 text-amber-300" />
        )}
      </span>
      <div className="flex-1">
        <p className={isSuccess ? "font-semibold text-emerald-100" : "font-semibold text-amber-100"}>{title}</p>
        <p className="mt-1 text-sm leading-6 text-zinc-300">{body}</p>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss"
        className="rounded-full p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
