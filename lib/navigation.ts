import type { NavigationItem } from "@/lib/types";

export const publicNav: NavigationItem[] = [
  { href: "/", label: "Home" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" }
];

export const dashboardNav: NavigationItem[] = [
  { href: "/dashboard", label: "Overview" },
  { href: "/screener", label: "Screener" },
  { href: "/markets", label: "Markets" },
  { href: "/watchlist", label: "Watchlists" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/alerts", label: "Alerts" },
  { href: "/news", label: "News" },
  { href: "/ai", label: "AI Desk", badge: "PRO" },
  { href: "/moomoo", label: "Moomoo Desk", badge: "LIVE" },
  { href: "/settings", label: "Settings" },
  { href: "/billing", label: "Billing" }
];

export const adminNav: NavigationItem[] = [
  { href: "/admin", label: "Admin Hub" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/transactions", label: "Transactions" },
  { href: "/admin/subscriptions", label: "Subscriptions" },
  { href: "/admin/logs", label: "Audit Logs" },
  { href: "/admin/analytics", label: "Analytics" },
  { href: "/admin/risk", label: "Risk" }
];
