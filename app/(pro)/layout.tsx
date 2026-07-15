import { auth } from "@clerk/nextjs/server";
import { ConvexHttpClient } from "convex/browser";
import type { Route } from "next";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { api } from "@/convex/_generated/api";
import { AppSidebar } from "@/components/layout/app-sidebar";

/**
 * Pro-plan gate for all routes under app/(pro)/.
 * Free-tier users are redirected to /billing with an upgrade prompt.
 */
export default async function ProLayout({ children }: { children: ReactNode }) {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in" as Route);
  }

  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!convexUrl) {
    throw new Error("NEXT_PUBLIC_CONVEX_URL is not configured.");
  }

  const convex = new ConvexHttpClient(convexUrl);
  const user = await convex.query(api.users.getCurrentUserByClerkId, {
    clerkId: userId
  });

  if (!user || user.plan === "free") {
    redirect("/billing?upgrade=required" as Route);
  }

  return (
    <div className="flex min-h-screen bg-zinc-950">
      <AppSidebar />
      <div className="flex-1 min-w-0 overflow-auto">{children}</div>
    </div>
  );
}
