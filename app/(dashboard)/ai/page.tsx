import { StockChatWorkspace } from "@/components/ai/stock-chat-workspace";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function AIPage() {
  return (
    <DashboardShell
      title="AI stock chat"
      subtitle="Persistent research conversations with streaming answers, source citations, follow-ups, saved preferences, and searchable chat history."
    >
      <StockChatWorkspace />
    </DashboardShell>
  );
}
