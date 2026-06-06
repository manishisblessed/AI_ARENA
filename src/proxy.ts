import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

const protectedPrefixes = [
  "/dashboard",
  "/compare",
  "/workspaces",
  "/history",
  "/analytics",
  "/billing",
  "/settings",
];

const adminPrefixes = ["/admin"];

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const pathname = nextUrl.pathname;
  const user = req.auth?.user;

  if (pathname.startsWith("/compare/shared/")) {
    return NextResponse.next();
  }

  const isAdminRoute = adminPrefixes.some((p) => pathname.startsWith(p));
  const isProtected =
    protectedPrefixes.some((p) => pathname.startsWith(p)) || isAdminRoute;
  const isAuthPage =
    pathname === "/login" || pathname === "/register";

  if (isProtected && !isLoggedIn) {
    const loginUrl = new URL("/login", nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isLoggedIn && user?.status === "SUSPENDED" && !isAuthPage) {
    const loginUrl = new URL("/login", nextUrl.origin);
    loginUrl.searchParams.set("error", "suspended");
    return NextResponse.redirect(loginUrl);
  }

  if (isAdminRoute && isLoggedIn && user?.platformRole !== "ADMIN") {
    return NextResponse.redirect(new URL("/dashboard", nextUrl.origin));
  }

  if (isAuthPage && isLoggedIn && user?.status !== "SUSPENDED") {
    const dest =
      user?.platformRole === "ADMIN" && nextUrl.searchParams.get("admin") === "1"
        ? "/admin"
        : "/dashboard";
    return NextResponse.redirect(new URL(dest, nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/compare/:path*",
    "/workspaces/:path*",
    "/history/:path*",
    "/analytics/:path*",
    "/billing/:path*",
    "/settings/:path*",
    "/admin",
    "/admin/:path*",
    "/login",
    "/register",
  ],
};
