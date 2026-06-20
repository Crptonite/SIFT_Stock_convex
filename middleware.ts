import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher(["/", "/pricing(.*)", "/about(.*)", "/sign-in(.*)", "/sign-up(.*)", "/admin-sign-in(.*)"]);
const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/screener(.*)",
  "/markets(.*)",
  "/watchlist(.*)",
  "/portfolio(.*)",
  "/alerts(.*)",
  "/news(.*)",
  "/ai(.*)",
  "/stock(.*)",
  "/ai-sentiment(.*)",
  "/dca(.*)",
  "/backtesting(.*)",
  "/bonds(.*)",
  "/admin(.*)"
]);

export default clerkMiddleware(async (auth, req) => {
  if (isPublicRoute(req)) {
    return NextResponse.next();
  }

  if (isProtectedRoute(req)) {
    await auth.protect();
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next|.*\\..*).*)", "/(api|trpc)(.*)"]
};
