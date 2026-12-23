import { NextResponse, type NextRequest } from "next/server";
import {
  buildSignInRedirectPath,
  RETURN_PATH_HEADER,
} from "@/lib/auth-redirect";

const SESSION_COOKIE_MARKER = "better-auth.session_token";

/**
 * Send signed-out visitors to sign-in with the deep link they requested.
 * The return path header lets layouts keep `next` when a cookie is stale.
 * The dashboard and onboarding layouts still verify the session server-side.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const requestedPath =
    pathname === "/onboarding" ? "/onboarding/step-1" : `${pathname}${search}`;
  const hasSessionCookie = request.cookies
    .getAll()
    .some(({ name }) => name.includes(SESSION_COOKIE_MARKER));

  if (!hasSessionCookie) {
    return NextResponse.redirect(
      new URL(buildSignInRedirectPath(requestedPath), request.url),
    );
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(RETURN_PATH_HEADER, requestedPath);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/dashboard/:path*", "/onboarding/:path*"],
};
