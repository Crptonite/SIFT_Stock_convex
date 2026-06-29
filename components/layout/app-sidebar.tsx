"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { UserButton } from "@clerk/nextjs";
import {
  LayoutDashboard, SlidersHorizontal, TrendingUp, Star, Briefcase,
  Newspaper, Bell, MessageSquare, Activity, FlaskConical, Landmark,
  Repeat, Settings, CreditCard, Users, ArrowLeftRight, FileText,
  BarChart2, ShieldAlert, Hash, ChevronLeft, ChevronRight, Menu
} from "lucide-react";
import { cn } from "@/lib/utils";
import { NotificationBell } from "@/components/ui/notification-bell";
import { dashboardNav, adminNav } from "@/lib/navigation";
import type { NavigationItem } from "@/lib/types";

const ICON_MAP: Record<string, React.ElementType> = {
  LayoutDashboard, SlidersHorizontal, TrendingUp, Star, Briefcase,
  Newspaper, Bell, MessageSquare, Activity, FlaskConical, Landmark,
  Repeat, Settings, CreditCard, Users, ArrowLeftRight, FileText,
  BarChart2, ShieldAlert, Hash
};

function NavIcon({ name, className }: { name?: string; className?: string }) {
  const Icon = name ? ICON_MAP[name] : null;
  if (!Icon) return <span className={cn("w-4 h-4", className)} />;
  return <Icon className={cn("w-4 h-4 flex-shrink-0", className)} />;
}

function groupItems(items: NavigationItem[]) {
  const groups: Record<string, NavigationItem[]> = {};
  for (const item of items) {
    const section = item.section ?? "Other";
    if (!groups[section]) groups[section] = [];
    groups[section].push(item);
  }
  return groups;
}

interface AppSidebarProps {
  admin?: boolean;
}

export function AppSidebar({ admin = false }: AppSidebarProps) {
  const pathname = usePathname();
  const { user } = useUser();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const items = admin ? adminNav : dashboardNav;
  const groups = groupItems(items);

  // Close mobile sidebar on route change
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname.startsWith(href);

  const sidebar = (
    <aside
      className={cn(
        "flex flex-col h-full bg-zinc-950 border-r border-white/8 transition-all duration-200",
        collapsed ? "w-[60px]" : "w-[220px]"
      )}
    >
      {/* Logo + collapse button */}
      <div className={cn(
        "flex items-center border-b border-white/8 h-14 flex-shrink-0",
        collapsed ? "justify-center px-0" : "justify-between px-4"
      )}>
        {!collapsed && (
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-400/12 text-xs font-semibold text-emerald-200 flex-shrink-0">
              SF
            </span>
            <div className="leading-tight">
              <p className="text-xs font-semibold tracking-[0.3em] text-white">SIFT</p>
              <p className="text-[10px] text-zinc-500">{admin ? "Control room" : "Terminal"}</p>
            </div>
          </Link>
        )}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="hidden lg:flex w-7 h-7 items-center justify-center rounded-lg text-zinc-500 hover:bg-white/6 hover:text-zinc-200 transition-colors flex-shrink-0"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Nav groups */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-4">
        {Object.entries(groups).map(([section, sectionItems]) => (
          <div key={section}>
            {!collapsed && (
              <p className="px-2 pb-1 text-[10px] font-medium uppercase tracking-[0.12em] text-zinc-600">
                {section}
              </p>
            )}
            <div className="space-y-0.5">
              {sectionItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href as Route}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm transition-colors",
                      collapsed && "justify-center px-0",
                      active
                        ? "bg-emerald-400/12 text-emerald-200"
                        : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
                    )}
                  >
                    <NavIcon name={item.icon} className={active ? "text-emerald-300" : undefined} />
                    {!collapsed && (
                      <>
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.badge && (
                          <span className={cn(
                            "rounded-full px-1.5 py-0.5 text-[9px] font-semibold tracking-wider",
                            item.badge === "LIVE"
                              ? "bg-emerald-400/15 text-emerald-300 border border-emerald-400/20"
                              : "bg-zinc-800 text-zinc-400 border border-white/8"
                          )}>
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom: notifications + user */}
      <div className={cn(
        "flex-shrink-0 border-t border-white/8 py-3 px-2",
        collapsed ? "flex flex-col items-center gap-3" : "space-y-2"
      )}>
        {!collapsed && (
          <div className="flex items-center justify-between px-2">
            <NotificationBell />
          </div>
        )}
        <div className={cn(
          "flex items-center gap-2.5 rounded-xl px-2.5 py-2",
          collapsed && "justify-center px-0"
        )}>
          <UserButton afterSignOutUrl="/" />
          {!collapsed && user && (
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-zinc-200">
                {user.firstName ?? user.username ?? "User"}
              </p>
              <p className="truncate text-[10px] text-zinc-500">
                {user.primaryEmailAddress?.emailAddress}
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        className="lg:hidden fixed top-3 left-3 z-50 flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 border border-white/8 text-zinc-300"
        onClick={() => setMobileOpen((o) => !o)}
        aria-label="Toggle menu"
      >
        <Menu className="w-4 h-4" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/60"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <div className={cn(
        "lg:hidden fixed inset-y-0 left-0 z-50 transition-transform duration-200",
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-full w-[220px]">
          {sidebar}
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:flex h-screen sticky top-0">
        {sidebar}
      </div>
    </>
  );
}
