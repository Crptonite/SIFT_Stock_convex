import { DashboardShell } from "@/components/layout/dashboard-shell";
import { CashFlowPanel } from "@/components/portfolio/cash-flow-panel";
import { CashFundingPanel } from "@/components/portfolio/cash-funding-panel";
import { DepositStatusBanner } from "@/components/portfolio/deposit-status-banner";
import { PortfolioTracker } from "@/components/portfolio/portfolio-tracker";

export default async function PortfolioPage({
  searchParams
}: {
  searchParams: Promise<{ deposit?: string }>;
}) {
  const { deposit } = await searchParams;

  return (
    <DashboardShell
      title="Portfolio and capital movement"
      subtitle="Track holdings, deposits, withdrawals, available cash, and portfolio health without leaving the terminal."
    >
      <DepositStatusBanner status={deposit} />
      <PortfolioTracker />
      <CashFundingPanel />
      <CashFlowPanel />
    </DashboardShell>
  );
}
