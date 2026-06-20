import { Card } from "@/components/ui/card";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function AlertsPage() {
  return (
    <DashboardShell title="Alerts engine" subtitle="Price, dividend, volume, RSI, earnings, and news mention alerts with multi-channel delivery.">
      <Card>
        <p className="text-sm text-zinc-400">Delivery targets: in-app, email, Telegram, and WhatsApp once the notification layer is added.</p>
      </Card>
    </DashboardShell>
  );
}
