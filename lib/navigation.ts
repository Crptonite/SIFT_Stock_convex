import type { NavigationItem } from "@/lib/types";

export const publicNav: NavigationItem[] = [
  { href: "/", label: "Home" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" }
];

export const dashboardNav: NavigationItem[] = [
  // Main
  { href: "/dashboard",  label: "Dashboard",    icon: "LayoutDashboard", section: "Main" },
  { href: "/screener",   label: "Screener",     icon: "SlidersHorizontal", section: "Main" },
  { href: "/markets",    label: "Markets",      icon: "TrendingUp",      section: "Main" },
  { href: "/watchlist",  label: "Watchlist",    icon: "Star",            section: "Main" },
  { href: "/portfolio",  label: "Portfolio",    icon: "Briefcase",       section: "Main" },
  { href: "/news",       label: "News",         icon: "Newspaper",       section: "Main" },
  { href: "/alerts",     label: "Alerts",       icon: "Bell",            section: "Main" },
  // AI
  { href: "/ai",         label: "AI Desk",      icon: "MessageSquare",   section: "AI", badge: "PRO" },
  // Pro
  { href: "/moomoo",     label: "Moomoo Desk",  icon: "Activity",        section: "Pro", badge: "LIVE" },
  { href: "/backtesting",label: "Backtesting",  icon: "FlaskConical",    section: "Pro", badge: "PRO" },
  { href: "/bonds",      label: "Bonds",        icon: "Landmark",        section: "Pro", badge: "PRO" },
  { href: "/dca",        label: "DCA Planner",  icon: "Repeat",          section: "Pro", badge: "PRO" },
  // Account
  { href: "/settings",   label: "Settings",     icon: "Settings",        section: "Account" },
  { href: "/billing",    label: "Billing",      icon: "CreditCard",      section: "Account" },
  
];

export const adminNav: NavigationItem[] = [
  { href: "/admin",                  label: "Hub",           icon: "LayoutDashboard", section: "Admin" },
  { href: "/admin/users",            label: "Users",         icon: "Users",           section: "Admin" },
  { href: "/admin/transactions",     label: "Transactions",  icon: "ArrowLeftRight",  section: "Admin" },
  { href: "/admin/subscriptions",    label: "Subscriptions", icon: "Repeat",          section: "Admin" },
  { href: "/admin/logs",             label: "Audit Logs",    icon: "FileText",        section: "Admin" },
  { href: "/admin/analytics",        label: "Analytics",     icon: "BarChart2",       section: "Admin" },
  { href: "/admin/risk",             label: "Risk",          icon: "ShieldAlert",     section: "Admin" },
  { href: "/admin/discord",          label: "Discord",       icon: "Hash",            section: "Admin" },
];
