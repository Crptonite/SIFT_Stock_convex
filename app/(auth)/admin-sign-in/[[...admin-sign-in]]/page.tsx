"use client";

import { SignIn, useUser } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { api } from "@/convex/_generated/api";

export default function AdminSignInPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const createOrUpdateAdmin = useMutation(api.admin.createOrUpdateAdmin);

  useEffect(() => {
    if (!isLoaded || !user || isProcessing) {
      return;
    }

    const email = user.primaryEmailAddress?.emailAddress;

    if (!email) {
      return;
    }

    setIsProcessing(true);
    createOrUpdateAdmin({
      clerkId: user.id,
      email,
      name: user.fullName || undefined
    })
      .then(() => {
        router.push("/admin");
      })
      .catch((err) => {
        console.error("Failed to create/update admin user:", err);
        setIsProcessing(false);
      });
  }, [createOrUpdateAdmin, isLoaded, isProcessing, router, user]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#edf1f4] px-6">
      {isProcessing ? (
        <div className="max-w-md rounded border border-gray-200 bg-white p-8 text-center shadow-sm">
          <h1 className="mb-2 text-2xl font-bold text-[#31485c]">Setting up admin account...</h1>
          <p className="text-gray-600">Verifying your Google or GitHub identity with Convex.</p>
        </div>
      ) : (
        <div className="grid w-full max-w-5xl overflow-hidden rounded border border-[#d4dbe1] bg-white shadow-sm md:grid-cols-[1fr_420px]">
          <div className="bg-[#3d5b73] p-10 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.35em] text-blue-100">SIFT Admin</p>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight">Operations dashboard</h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-blue-50/80">
              Sign in with an approved Google or GitHub account to manage users, billing, AI usage, alerts, and platform risk.
            </p>
            <div className="mt-10 grid grid-cols-3 gap-3 text-center">
              {["Reports", "Users", "Risk"].map((item) => (
                <div key={item} className="rounded border border-white/20 bg-white/10 px-4 py-5">
                  <p className="text-sm font-semibold">{item}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-center p-8">
            <SignIn
              appearance={{
                elements: {
                  card: "shadow-none border border-gray-200",
                  formButtonPrimary: "bg-[#344f66] hover:bg-[#2b4054] text-sm normal-case",
                  socialButtonsBlockButton: "border-gray-300 text-[#344f66] hover:bg-gray-50",
                  headerTitle: "text-[#31485c]",
                  headerSubtitle: "text-gray-500"
                }
              }}
              fallbackRedirectUrl="/admin"
            />
          </div>
        </div>
      )}
    </div>
  );
}
