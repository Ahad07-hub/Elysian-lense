import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { currentUser, homeFor } from "@/lib/session";

export async function GET(req: Request) {
  const { searchParams, origin } = new URL(req.url);
  const code = searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) { const me = await currentUser(); return NextResponse.redirect(`${origin}${me?.role === "photographer" ? "/dashboard/profile" : homeFor(me?.role)}`); }
  }
  return NextResponse.redirect(`${origin}/login?error=verification`);
}
