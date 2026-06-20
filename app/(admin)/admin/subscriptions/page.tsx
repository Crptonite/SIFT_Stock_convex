import { Card } from "@/components/ui/card";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function AdminSubscriptionsPage() {
  return (
    <DashboardShell admin title="Subscriptions" subtitle="Plan status, churn signals, upgrade funnels, and payment support operations.">
      <Card>
        <p className="text-sm text-zinc-400">Reserved for Stripe-linked subscription operations and support tools.</p>
      </Card>
    </DashboardShell>
  );
}
