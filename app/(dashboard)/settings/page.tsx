import { PlanAndDepositPanel } from "@/components/billing/plan-and-deposit-panel";
import { SettingsGrid } from "@/components/dashboard/settings-grid";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function SettingsPage() {
  return (
    <DashboardShell
      title="Settings"
      subtitle="Profile, security, billing, API usage, notifications, and help in one clear account workspace."
    >
      <SettingsGrid />
      <PlanAndDepositPanel />
    </DashboardShell>
  );
}
