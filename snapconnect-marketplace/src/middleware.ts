import { NextResponse, type NextRequest } from "next/server";

// Demo mode: no auth middleware — all routes accessible.
// Replace with the full Supabase SSR middleware when you have real credentials.
export async function middleware(req: NextRequest) {
  return NextResponse.next({ request: req });
}

export const config = { matcher: ["/dashboard/:path*", "/account/:path*", "/login", "/register", "/signup"] };
