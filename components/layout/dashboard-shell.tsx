import Link from "next/link";
import type { Route } from "next";
import type { PropsWithChildren } from "react";

import { adminNav, dashboardNav } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export function DashboardShell({
  title,
  subtitle,
  children,
  admin = false
}: PropsWithChildren<{ title: string; subtitle: string; admin?: boolean }>) {
  const items = admin ? adminNav : dashboardNav;

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <div className="mx-auto grid max-w-7xl gap-6 px-6 py-8 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="rounded-[28px] border border-white/8 bg-white/[0.03] p-5 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
          <Link href="/" className="mb-8 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-400/12 text-sm font-semibold text-emerald-200">
              SF
            </span>
            <div>
              <p className="text-sm font-semibold tracking-[0.3em] text-white">SIFT</p>
              <p className="text-xs text-zinc-500">{admin ? "Control room" : "Trade terminal"}</p>
            </div>
          </Link>
          <div className="space-y-2">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href as Route}
                className={cn(
                  "flex items-center justify-between rounded-2xl px-4 py-3 text-sm text-zinc-300 transition hover:bg-white/6 hover:text-white"
                )}
              >
                <span>{item.label}</span>
                {item.badge ? (
                  <span className="rounded-full border border-emerald-300/30 bg-emerald-400/12 px-2 py-0.5 text-[10px] tracking-[0.2em] text-emerald-200">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            ))}
          </div>
        </aside>

        <main className="space-y-6">
          <div className="rounded-[30px] border border-white/8 bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.15),transparent_28%),linear-gradient(180deg,rgba(24,24,27,0.96),rgba(10,10,12,0.96))] p-8 shadow-[0_32px_90px_rgba(0,0,0,0.36)]">
            <p className="text-xs uppercase tracking-[0.35em] text-emerald-200/80">{admin ? "Admin" : "Workspace"}</p>
            <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h1 className="text-3xl font-semibold tracking-tight text-white">{title}</h1>
                <p className="mt-2 max-w-2xl text-sm text-zinc-400">{subtitle}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-zinc-300">
                Mode: <span className="text-white">{admin ? "Operations and risk" : "Portfolio and research"}</span>
              </div>
            </div>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
