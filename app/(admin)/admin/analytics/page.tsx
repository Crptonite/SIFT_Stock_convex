import { Card } from "@/components/ui/card";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function AdminAnalyticsPage() {
  return (
    <DashboardShell admin title="Analytics" subtitle="DAU, MAU, conversion, retention, top searched stocks, and AI usage patterns.">
      <Card>
        <p className="text-sm text-zinc-400">Analytics modules can be layered here once event tracking is connected.</p>
      </Card>
    </DashboardShell>
  );
}
