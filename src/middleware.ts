import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";

export const runtime = "nodejs";

/** Route -> required role mapping */
const roleProtectedRoutes: Record<string, string[]> = {
  "/dashboard/admin": ["admin"],
  "/dashboard/manager": ["admin", "manager"],
  "/dashboard/chef": ["admin", "manager", "chef"],
  "/dashboard/cashier": ["admin", "manager", "cashier"],
};

/** All routes under /dashboard require authentication */
const protectedRoutePrefix = "/dashboard";

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // -- Skip auth check for public routes --
  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/signup") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/api/") ||
    pathname === "/" ||
    pathname.startsWith("/_next") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // -- Authenticated route check --
  if (pathname.startsWith(protectedRoutePrefix)) {
    // Validate session via the auth API
    try {
      const session = await auth.api.getSession({
        headers: request.headers,
      });

      // Not logged in -> redirect to login
      if (!session) {
        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set("redirect", pathname);
        return NextResponse.redirect(loginUrl);
      }

      // Role-based check for sub-routes
      const userRole = session.user.role || "customer";
      for (const [route, allowedRoles] of Object.entries(
        roleProtectedRoutes
      )) {
        if (pathname.startsWith(route)) {
          if (!allowedRoles.includes(userRole)) {
            const unauthorized = new URL("/dashboard", request.url);
            return NextResponse.redirect(unauthorized);
          }
        }
      }

      // Allow access
      return NextResponse.next();
    } catch {
      // On error, redirect to login for safety
      const loginUrl = new URL("/login", request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Apply to all routes except static files
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
