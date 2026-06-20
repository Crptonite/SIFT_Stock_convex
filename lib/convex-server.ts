import { auth, currentUser } from "@clerk/nextjs/server";
import { ConvexHttpClient } from "convex/browser";

import { api } from "@/convex/_generated/api";

export function getConvexClient() {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;

  if (!url) {
    throw new Error("NEXT_PUBLIC_CONVEX_URL is not configured.");
  }

  return new ConvexHttpClient(url);
}

export async function requireAppUser() {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const convex = getConvexClient();
  let appUser = await convex.query(api.users.getCurrentUserByClerkId, {
    clerkId: userId
  });

  if (!appUser) {
    const clerkUser = await currentUser();

    await convex.mutation(api.users.upsertUser, {
      clerkId: userId,
      email: clerkUser?.emailAddresses[0]?.emailAddress ?? `${userId}@unknown.local`,
      username: clerkUser?.username ?? clerkUser?.firstName ?? undefined
    });

    appUser = await convex.query(api.users.getCurrentUserByClerkId, {
      clerkId: userId
    });
  }

  if (!appUser) {
    throw new Error("Unable to create user profile.");
  }

  return { clerkId: userId, convex, appUser };
}
