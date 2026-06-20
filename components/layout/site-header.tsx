"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import { dashboardNav, publicNav } from "@/lib/navigation";
import { Button } from "@/components/ui/button";
import { NotificationBell } from "@/components/ui/notification-bell";
import { Show } from "@clerk/nextjs";

export function SiteHeader() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/8 bg-zinc-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-emerald-300/30 bg-emerald-400/12 text-sm font-semibold text-emerald-200">
            SF
          </span>
          <div>
            <p className="text-sm font-semibold tracking-[0.35em] text-zinc-100">SIFT</p>
            <p className="text-xs text-zinc-500">AI Investment Intelligence</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          <Show when="signed-out">
            {publicNav.map((item) => (
              <Link key={item.href} href={item.href as Route} className="text-sm text-zinc-300 transition hover:text-white">
                {item.label}
              </Link>
            ))}
          </Show>
          
          <Show when="signed-in">
            {dashboardNav.slice(0, 4).map((item) => (
              <Link key={item.href} href={item.href as Route} className="text-sm text-zinc-500 transition hover:text-zinc-200">
                {item.label}
              </Link>
            ))}
          </Show>
        </nav>

        <div className="flex items-center gap-3">
          <Show when="signed-out">
            <Button variant="ghost" asChild>
              <Link href={"/sign-in" as Route}>Sign In</Link>
            </Button>
          </Show>

          <Show when="signed-in">
            <NotificationBell />
            <Button asChild>
              <Link href="/dashboard">Launch Terminal</Link>
            </Button>
          </Show>
        </div>
      </div>
    </header>
  );
}
