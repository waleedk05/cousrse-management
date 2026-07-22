import { NextResponse } from "next/server";

export function proxy(request) {
  // Lite version: No setup wizard routing needed
  // All requests pass through to dashboard
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next|favicon.ico|.*\\..*).*)"],
};
