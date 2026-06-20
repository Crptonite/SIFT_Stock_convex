"use client";

import { useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { Bell, CheckCheck, Info, ShoppingCart, TrendingUp, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { api } from "@/convex/_generated/api";
import { cn } from "@/lib/utils";
import type { Id } from "@/convex/_generated/dataModel";

// Icon per notification type
const TYPE_ICON = {
  order: ShoppingCart,
  news: TrendingUp,
  alert: Zap,
  system: Info
} as const;

const TYPE_COLOR = {
  order: "text-emerald-300",
  news: "text-sky-300",
  alert: "text-amber-300",
  system: "text-zinc-400"
} as const;

function fmtRelative(ts: number) {
  const diff = Date.now() - ts;
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return new Date(ts).toLocaleDateString();
}

export function NotificationBell() {
  const { user } = useUser();
  const clerkId = user?.id ?? "";

  const notifications = useQuery(
    api.notifications.getNotifications,
    clerkId ? { clerkId, limit: 20 } : "skip"
  );
  const unreadCount = useQuery(
    api.notifications.getUnreadCount,
    clerkId ? { clerkId } : "skip"
  );

  const markRead = useMutation(api.notifications.markRead);
  const markAllRead = useMutation(api.notifications.markAllRead);

  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [open]);

  if (!clerkId) return null;

  const count = unreadCount ?? 0;

  return (
    <div className="relative" ref={ref}>
      {/* Bell button */}
      <button
        className={cn(
          "relative flex h-9 w-9 items-center justify-center rounded-2xl border transition",
          open
            ? "border-emerald-300/30 bg-emerald-400/10 text-emerald-300"
            : "border-white/10 bg-white/5 text-zinc-400 hover:border-white/20 hover:text-white"
        )}
        onClick={() => setOpen((v) => !v)}
        aria-label={`Notifications${count > 0 ? ` (${count} unread)` : ""}`}
      >
        <Bell className="h-4 w-4" />
        {count > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400 text-[9px] font-bold text-zinc-950">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute right-0 top-11 z-50 w-80 rounded-[24px] border border-white/10 bg-[linear-gradient(180deg,rgba(24,24,27,0.98),rgba(10,10,12,0.99))] shadow-[0_20px_60px_rgba(0,0,0,0.5)] backdrop-blur-xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
            <div>
              <p className="text-sm font-semibold text-white">Notifications</p>
              {count > 0 && (
                <p className="text-xs text-zinc-500">{count} unread</p>
              )}
            </div>
            {count > 0 && (
              <button
                className="flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs text-zinc-400 hover:bg-white/5 hover:text-white transition"
                onClick={() => clerkId && markAllRead({ clerkId })}
              >
                <CheckCheck className="h-3.5 w-3.5" /> Mark all read
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-[380px] overflow-y-auto py-2">
            {notifications === undefined ? (
              <div className="px-5 py-8 text-center text-sm text-zinc-600">Loading…</div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-5 py-10 text-center">
                <Bell className="h-8 w-8 text-zinc-700" />
                <p className="text-sm text-zinc-500">No notifications yet</p>
                <p className="text-xs text-zinc-600">Orders and news will appear here</p>
              </div>
            ) : (
              notifications.map((n) => {
                const Icon = TYPE_ICON[n.type as keyof typeof TYPE_ICON] ?? Info;
                const iconColor = TYPE_COLOR[n.type as keyof typeof TYPE_COLOR] ?? "text-zinc-400";
                return (
                  <button
                    key={n._id}
                    className={cn(
                      "flex w-full items-start gap-3 px-5 py-3.5 text-left transition hover:bg-white/[0.03]",
                      !n.read && "bg-white/[0.02]"
                    )}
                    onClick={() => !n.read && markRead({ notificationId: n._id as Id<"notifications"> })}
                  >
                    <div className={cn(
                      "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl",
                      !n.read ? "bg-white/8" : "bg-white/4"
                    )}>
                      <Icon className={cn("h-3.5 w-3.5", iconColor)} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className={cn("text-xs font-medium leading-snug", n.read ? "text-zinc-400" : "text-white")}>
                          {n.title}
                        </p>
                        {!n.read && (
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                        )}
                      </div>
                      <p className="mt-0.5 text-xs leading-snug text-zinc-500 line-clamp-2">{n.body}</p>
                      <p className="mt-1 text-[10px] text-zinc-600">{fmtRelative(n.createdAt)}</p>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Footer */}
          {(notifications?.length ?? 0) > 0 && (
            <div className="border-t border-white/8 px-5 py-3">
              <p className="text-center text-xs text-zinc-600">
                Showing last {notifications?.length} notifications
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
