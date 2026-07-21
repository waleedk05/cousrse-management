import { NextResponse } from "next/server";

export function proxy(request) {
  const { nextUrl, cookies } = request;
  const pathname = nextUrl.pathname;
  const setupCookie = cookies.get("abms_setup_complete")?.value;
  const isSetupRoute = pathname === "/setup" || pathname.startsWith("/setup/");
  const isEditMode = nextUrl.searchParams.get("mode") === "edit";

  // Cookie is treated as a fast path only; DB-backed checks still run in layouts/pages.
  if (setupCookie === "0" && !isSetupRoute) {
    return NextResponse.redirect(new URL("/setup", request.url));
  }

  if (setupCookie === "1" && isSetupRoute && !isEditMode) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next|favicon.ico|.*\\..*).*)"],
};
