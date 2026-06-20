import { auth, currentUser } from "@clerk/nextjs/server";
import { ConvexHttpClient } from "convex/browser";
import { NextResponse } from "next/server";

import { api } from "@/convex/_generated/api";

function getConvexClient() {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;

  if (!url) {
    throw new Error("NEXT_PUBLIC_CONVEX_URL is not configured.");
  }

  return new ConvexHttpClient(url);
}

export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const clerkUser = await currentUser();
    const convex = getConvexClient();

    let appUser = await convex.query(api.users.getCurrentUserByClerkId, {
      clerkId: userId
    });

    if (!appUser && clerkUser) {
      await convex.mutation(api.users.upsertUser, {
        clerkId: userId,
        email: clerkUser.emailAddresses[0]?.emailAddress ?? `${userId}@unknown.local`,
        username: clerkUser.username ?? clerkUser.firstName ?? undefined,
        role: "user",
        plan: "free"
      });

      appUser = await convex.query(api.users.getCurrentUserByClerkId, {
        clerkId: userId
      });
    }

    return NextResponse.json({
      user: appUser
        ? {
            id: appUser._id,
            clerkId: appUser.clerkId,
            email: appUser.email,
            username: appUser.username ?? null,
            role: appUser.role,
            plan: appUser.plan
          }
        : null
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to load account summary." },
      { status: 500 }
    );
  }
}
