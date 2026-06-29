import type { ReactNode } from "react";
import { AdminGuard } from "@/components/admin/admin-guard";
import { AppSidebar } from "@/components/layout/app-sidebar";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AdminGuard>
      <div className="flex min-h-screen bg-zinc-950">
        <AppSidebar admin />
        <div className="flex-1 min-w-0 overflow-auto">
          {children}
        </div>
      </div>
    </AdminGuard>
  );
}
