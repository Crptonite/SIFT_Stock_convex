"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Id } from "@/convex/_generated/dataModel";

type AdminUser = {
  _id: Id<"users">;
  email: string;
  username?: string | null;
  role: "user" | "pro" | "admin";
  plan: "free" | "pro" | "enterprise";
  subscriptionStatus?: string | null;
  subscriptionPlan?: "free" | "pro" | "enterprise";
  walletBalance?: number;
  usedPriceIds?: string[];
  createdAt: number;
};

export function AdminUserManager() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [selectedRole, setSelectedRole] = useState<"user" | "pro" | "admin">("user");
  const [selectedPlan, setSelectedPlan] = useState<"free" | "pro" | "enterprise">("free");

  const allUsers = useQuery(api.admin.getAllUsers);
  const searchResults = useQuery(api.admin.searchUsers, searchQuery.length > 0 ? { query: searchQuery } : "skip");
  const updateUserRole = useMutation(api.admin.updateUserRole);
  const updateUserPlan = useMutation(api.admin.updateUserPlan);
  const adjustBalance = useMutation(api.admin.adjustUserBalance);

  const users = searchQuery.length > 0 ? searchResults : allUsers;

  const handleSelectUser = (user: AdminUser) => {
    setSelectedUser(user);
    setSelectedRole(user.role);
    setSelectedPlan(user.plan);
  };

  const handleUpdateRole = async (userId: Id<"users">, newRole: "user" | "pro" | "admin") => {
    try {
      await updateUserRole({ userId, newRole });
      setSelectedRole(newRole);
      alert("User role updated successfully");
    } catch (error) {
      console.error("Failed to update role:", error);
      alert("Failed to update user role");
    }
  };

  const handleUpdatePlan = async (
    userId: Id<"users">,
    newPlan: "free" | "pro" | "enterprise"
  ) => {
    try {
      await updateUserPlan({ userId, newPlan });
      setSelectedPlan(newPlan);
      alert("User plan updated successfully");
    } catch (error) {
      console.error("Failed to update plan:", error);
      alert("Failed to update user plan");
    }
  };

  const handleAdjustBalance = async (userId: Id<"users">, delta: number) => {
    try {
      await adjustBalance({ userId, delta });
      alert("Balance adjusted successfully");
    } catch (error) {
      console.error("Failed to adjust balance:", error);
      alert("Failed to adjust balance");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* User List */}
      <div className="lg:col-span-1">
        <Card className="bg-white border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Users</h3>
          <input
            type="text"
            placeholder="Search by email or username…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-[#C0A47B]"
          />
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {!users ? (
              <p className="text-gray-500 text-sm">Loading users…</p>
            ) : users.length === 0 ? (
              <p className="text-gray-500 text-sm">No users found</p>
            ) : (
              users.map((user) => (
                <button
                  key={user._id}
                  onClick={() => handleSelectUser(user)}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                    selectedUser?._id === user._id
                      ? "bg-[#C0A47B] text-white"
                      : "bg-gray-100 text-gray-900 hover:bg-gray-200"
                  }`}
                >
                  <div className="font-medium truncate">{user.email}</div>
                  <div className="text-xs opacity-75">{user.role} • {user.plan}</div>
                </button>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* User Details */}
      <div className="lg:col-span-2">
        {selectedUser ? (
          <Card className="bg-white border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">{selectedUser.email}</h3>

            <div className="space-y-4">
              {/* User Info */}
              <div>
                <label className="text-sm font-medium text-gray-700">Email</label>
                <p className="text-gray-900">{selectedUser.email}</p>
              </div>

              {selectedUser.username && (
                <div>
                  <label className="text-sm font-medium text-gray-700">Username</label>
                  <p className="text-gray-900">{selectedUser.username}</p>
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-gray-700">Created At</label>
                <p className="text-gray-900">
                  {new Date(selectedUser.createdAt).toLocaleDateString()}
                </p>
              </div>

              {/* Role Selector */}
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">Role</label>
                <div className="flex gap-2">
                  {(["user", "pro", "admin"] as const).map((role) => (
                    <Button
                      key={role}
                      variant={selectedRole === role ? "default" : "secondary"}
                      size="sm"
                      onClick={() => handleUpdateRole(selectedUser._id, role)}
                      className={
                        selectedRole === role
                          ? "bg-[#C0A47B] text-white"
                          : "border-gray-300 text-gray-700"
                      }
                    >
                      {role}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Plan Selector */}
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">Plan</label>
                <div className="flex gap-2">
                  {(["free", "pro", "enterprise"] as const).map((plan) => (
                    <Button
                      key={plan}
                      variant={selectedPlan === plan ? "default" : "secondary"}
                      size="sm"
                      onClick={() => handleUpdatePlan(selectedUser._id, plan)}
                      className={
                        selectedPlan === plan
                          ? "bg-[#C0A47B] text-white"
                          : "border-gray-300 text-gray-700"
                      }
                    >
                      {plan}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Wallet Balance */}
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Wallet Balance
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Amount"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C0A47B]"
                    id="balanceDelta"
                  />
                  <Button
                    size="sm"
                    onClick={() => {
                      const input = document.getElementById("balanceDelta") as HTMLInputElement;
                      const delta = parseFloat(input.value);
                      if (isNaN(delta)) {
                        alert("Please enter a valid number");
                        return;
                      }
                      handleAdjustBalance(selectedUser._id, delta);
                      input.value = "";
                    }}
                    className="bg-[#C0A47B] text-white hover:bg-[#a88d65]"
                  >
                    Adjust
                  </Button>
                </div>
                <p className="text-gray-600 text-sm mt-1">
                  Current: ${selectedUser.walletBalance?.toFixed(2) ?? "0.00"}
                </p>
              </div>
            </div>
          </Card>
        ) : (
          <Card className="bg-gray-100 border border-gray-200 p-6 h-full flex items-center justify-center">
            <p className="text-gray-500 text-center">Select a user to view and manage details</p>
          </Card>
        )}
      </div>
    </div>
  );
}
