import { PlanAndDepositPanel } from "@/components/billing/plan-and-deposit-panel";
import { BillingGrid } from "@/components/dashboard/billing-grid";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function BillingPage() {
  return (
    <DashboardShell
      title="Billing"
      subtitle="Stripe subscriptions, usage credits, invoices, and plan state synced through Convex."
    >
      <PlanAndDepositPanel />
      <BillingGrid />
    </DashboardShell>
  );
}
