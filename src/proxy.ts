import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { isTeamMember } from "@/lib/team-users";

export const proxy = auth((request) => {
  const { pathname, search } = request.nextUrl;
  // Check the email itself, not just that a session exists: Auth.js can return
  // an error object here when it is misconfigured.
  const signedIn = isTeamMember(request.auth?.user?.email);

  if (pathname === "/login") {
    return signedIn
      ? NextResponse.redirect(new URL("/", request.nextUrl))
      : NextResponse.next();
  }
  if (signedIn) return NextResponse.next();

  const login = new URL("/login", request.nextUrl);
  if (pathname !== "/" || search) login.searchParams.set("next", pathname + search);
  return NextResponse.redirect(login);
});

export const config = {
  matcher: ["/((?!api/auth/|_next/static/|_next/image|favicon\\.ico$).*)"],
};
