"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card } from "@/components/ui/card";

function StatCard({
  title,
  value,
  subtitle,
  icon
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
}) {
  return (
    <Card className="bg-white border border-gray-200">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-600 font-medium">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
        {icon && <div className="text-gray-400">{icon}</div>}
      </div>
    </Card>
  );
}

export function AdminDashboardStats() {
  const stats = useQuery(api.admin.getAdminStats);

  if (!stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="h-32 bg-gray-100 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          subtitle="Across all plans"
        />
        <StatCard
          title="Active Subscriptions"
          value={stats.activeSubscriptions}
          subtitle="Currently active"
        />
        <StatCard
          title="Total Revenue (Estimated)"
          value={`$${stats.totalRevenue.toLocaleString()}`}
          subtitle="Monthly basis"
        />
        <StatCard
          title="Critical Issues"
          value={stats.activeErrors}
          subtitle="Errors requiring attention"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="bg-white border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Users by Role</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Admins</span>
              <span className="font-semibold text-gray-900">{stats.usersByRole.admin}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Pro Users</span>
              <span className="font-semibold text-gray-900">{stats.usersByRole.pro}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Regular Users</span>
              <span className="font-semibold text-gray-900">{stats.usersByRole.user}</span>
            </div>
          </div>
        </Card>

        <Card className="bg-white border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Users by Plan</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Free Plan</span>
              <span className="font-semibold text-gray-900">{stats.usersByPlan.free}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Pro Plan</span>
              <span className="font-semibold text-gray-900">{stats.usersByPlan.pro}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Enterprise Plan</span>
              <span className="font-semibold text-gray-900">{stats.usersByPlan.enterprise}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
