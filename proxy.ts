import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// Auth routes that should redirect signed-in users to home
const isAuthRoute = createRouteMatcher([
  "/",
  "/sign-up(.*)",
  "/sign-in(.*)",
]);

// Public routes (auth pages + other public pages)
const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-up(.*)",
  "/sign-in(.*)",
  "/social-share",
  // Add other public pages here as needed
]);

// Public API routes
const isPublicApiRoute = createRouteMatcher([
  "/api/videos",
]);

export default clerkMiddleware(async (auth, req) => {
  const { userId } = await auth();
  const { pathname } = new URL(req.url);

  const isApi = pathname.startsWith("/api");
  const isHome = pathname === "/home";

  // 1. If NOT logged in
  if (!userId) {
    // API → return 401 (better than redirect)
    if (isApi && !isPublicApiRoute(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Page → redirect to signin
    if (!isPublicRoute(req)) {
      return NextResponse.redirect(new URL("/sign-in", req.url));
    }

    return NextResponse.next();
  }

  // 2. If logged in
  // Redirect from auth pages → home
  if (isAuthRoute(req) && !isHome) {
    return NextResponse.redirect(new URL("/home", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next|.*\\.(?:css|js|png|jpg|jpeg|gif|svg|ico)).*)",
    "/(api|trpc)(.*)",
  ],
};