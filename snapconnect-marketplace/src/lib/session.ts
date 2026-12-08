import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type UserRole = "photographer" | "customer" | "admin";

export type SessionUser = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  role: UserRole;
  suspended: boolean;
};

// Demo mode fallback user
const DEMO_USER: SessionUser = {
  id: "demo-user",
  full_name: "Demo Photographer",
  email: "demo@snapconnect.demo",
  phone: "+92-300-0000000",
  role: "photographer",
  suspended: false,
};

function isDemo() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return !url || url.includes("mock.supabase.co");
}

export async function currentUser(): Promise<SessionUser | null> {
  if (isDemo()) {
    return DEMO_USER;
  }
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    const { data: me } = await supabase.from("users").select("full_name, email, phone, role, suspended").eq("id", user.id).single();
    return me ? { id: user.id, ...me } : null;
  } catch {
    return null;
  }
}

export const homeFor = (role?: string) => (role === "admin" ? "/admin" : role === "photographer" ? "/dashboard" : "/account");

export async function requireRole(role: "photographer" | "customer"): Promise<SessionUser> {
  if (isDemo()) {
    return DEMO_USER;
  }
  const me = await currentUser();
  if (!me) redirect("/login");
  if (me.suspended) redirect("/");
  if (me.role !== role && me.role !== "admin") redirect(homeFor(me.role));
  return me;
}
