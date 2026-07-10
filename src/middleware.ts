import { NextResponse, type NextRequest } from "next/server";
import { getRoleHome } from "@/lib/auth";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const publicPaths = ["/", "/login", "/register", "/auth", "/api/org", "/api/health"];
  const isPublic = publicPaths.some((p) => pathname === p || pathname.startsWith(p + "/"));

  const { supabase, user, supabaseResponse } = await updateSession(request);

  if (isPublic) {
    if (user && (pathname === "/" || pathname.startsWith("/login") || pathname.startsWith("/register"))) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      return NextResponse.redirect(new URL(getRoleHome(profile?.role), request.url));
    }
    return supabaseResponse;
  }

  if (!user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  const role = profile?.role;

  if (pathname.startsWith("/coach") && role !== "COACH") {
    return NextResponse.redirect(new URL(getRoleHome(role), request.url));
  }
  if (pathname.startsWith("/seller") && role !== "SELLER") {
    return NextResponse.redirect(new URL(getRoleHome(role), request.url));
  }
  if (pathname.startsWith("/admin") && role !== "MANAGER") {
    return NextResponse.redirect(new URL(getRoleHome(role), request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/", "/login", "/register/:path*", "/coach/:path*", "/seller/:path*", "/admin/:path*"],
};
