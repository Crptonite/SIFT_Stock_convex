import { Card } from "@/components/ui/card";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function AiSentimentPage() {
  return (
    <DashboardShell title="AI sentiment engine" subtitle="Upload filings and earnings materials for risk flags, tone analysis, and confidence scoring.">
      <Card>
        <p className="text-sm text-zinc-400">Premium-only route for document analysis, management tone scoring, and long-form insight extraction.</p>
      </Card>
    </DashboardShell>
  );
}
