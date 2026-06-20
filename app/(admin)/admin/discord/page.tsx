import { DiscordWebhookManager } from "@/components/admin/discord-webhook-manager";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function AdminDiscordPage() {
  return (
    <DashboardShell
      admin
      title="Discord Integration"
      subtitle="Configure webhooks to send market summaries to Discord"
    >
      <DiscordWebhookManager />
    </DashboardShell>
  );
}
