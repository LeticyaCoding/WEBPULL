import { NextRequest, NextResponse } from "next/server";
export function middleware(req: NextRequest) {
  const hasSession = Boolean(req.cookies.get("whatsapp_crm_session"));
  if (!hasSession && req.nextUrl.pathname !== "/login" && !req.nextUrl.pathname.startsWith("/_next") && !req.nextUrl.pathname.startsWith("/api/auth")) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  if (hasSession && req.nextUrl.pathname === "/login") return NextResponse.redirect(new URL("/", req.url));
  return NextResponse.next();
}
export const config = { matcher: ["/((?!favicon.ico).*)"] };
