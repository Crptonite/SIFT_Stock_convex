export type UserRole = "user" | "pro" | "admin";

export type NavigationItem = {
  href: string;
  label: string;
  badge?: string;
  icon?: string;
  section?: string;
};

export type Metric = {
  label: string;
  value: string;
  change: string;
  tone: "positive" | "neutral" | "negative";
};

export type Holding = {
  ticker: string;
  name: string;
  shares: number;
  averagePrice: number;
  currentPrice: number;
  allocation: number;
  pnl: number;
};

export type CashActivity = {
  id: string;
  type: "deposit" | "withdrawal";
  amount: number;
  date: string;
  status: "settled" | "pending" | "failed";
  note: string;
};
