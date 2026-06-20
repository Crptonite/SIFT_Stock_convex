"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useConvexAuth, useQuery } from "convex/react";

import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

function GateCard({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-950 px-6 py-24 text-white">
      <div className="mx-auto max-w-md">
        <Card>
          <h1 className="text-xl font-semibold text-white">{title}</h1>
          <p className="mt-3 text-sm leading-6 text-zinc-400">{body}</p>
          {action ? <div className="mt-6">{action}</div> : null}
        </Card>
      </div>
    </div>
  );
}

export function AdminGuard({ children }: { children: ReactNode }) {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const isAdmin = useQuery(api.admin.isCurrentUserAdmin, isAuthenticated ? {} : "skip");

  if (isLoading || (isAuthenticated && isAdmin === undefined)) {
    return <GateCard title="Checking access…" body="Verifying your admin credentials." />;
  }

  if (!isAuthenticated) {
    return (
      <GateCard
        title="Sign in required"
        body="You need to be signed in with an admin account to view the control room."
        action={
          <Button asChild>
            <Link href={"/admin-sign-in" as Route}>Admin sign in</Link>
          </Button>
        }
      />
    );
  }

  if (!isAdmin) {
    return (
      <GateCard
        title="Admins only"
        body="Your account doesn't have admin privileges. Contact an administrator if you believe this is an error."
        action={
          <Button asChild variant="secondary">
            <Link href="/dashboard">Back to dashboard</Link>
          </Button>
        }
      />
    );
  }

  return <>{children}</>;
}
