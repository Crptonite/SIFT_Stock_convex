import type { PropsWithChildren } from "react";

export function DashboardShell({
  title,
  subtitle,
  children,
  admin = false
}: PropsWithChildren<{ title: string; subtitle: string; admin?: boolean }>) {
  return (
    <div className="min-h-full bg-zinc-950 text-white">
      <div className="p-6 space-y-6">
        {/* Page header */}
        <div className="rounded-[24px] border border-white/8 bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.12),transparent_30%),linear-gradient(180deg,rgba(24,24,27,0.96),rgba(10,10,12,0.96))] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.3)]">
          <p className="text-[10px] uppercase tracking-[0.35em] text-emerald-200/70">
            {admin ? "Admin" : "Workspace"}
          </p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-white">{title}</h1>
              <p className="mt-1 max-w-2xl text-sm text-zinc-400">{subtitle}</p>
            </div>
            <div className="rounded-xl border border-white/8 bg-black/20 px-3 py-2 text-xs text-zinc-400 whitespace-nowrap">
              Mode: <span className="text-zinc-200">{admin ? "Operations" : "Research"}</span>
            </div>
          </div>
        </div>

        {/* Page content */}
        {children}
      </div>
    </div>
  );
}
