import { SignIn } from "@clerk/nextjs";
import Link from "next/link";
import type { Route } from "next";

export default function Page() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-[#f4f7f6]">
      <div className="flex flex-col items-center gap-4">
        <SignIn
          appearance={{
            elements: {
              formButtonPrimary: 'bg-[#C0A47B] hover:bg-[#a88d65] text-sm normal-case',
            },
          }}
        />
        <div className="text-sm text-gray-600">
          Admin?{" "}
          <Link
            href={"/admin-sign-in" as Route}
            className="text-[#C0A47B] hover:text-[#a88d65] font-medium"
          >
            Sign in to admin portal
          </Link>
        </div>
      </div>
    </div>
  );
}