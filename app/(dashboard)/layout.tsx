import type { ReactNode } from "react";
import { AppSidebar } from "@/components/layout/app-sidebar";

export default function DashboardGroupLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-zinc-950">
      <AppSidebar />
      <div className="flex-1 min-w-0 overflow-auto">
        {children}
      </div>
    </div>
  );
}
