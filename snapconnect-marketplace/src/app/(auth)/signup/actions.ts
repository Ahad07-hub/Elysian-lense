"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  full_name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z.string().min(8, "Use at least 8 characters").max(72),
  phone: z.string().trim().regex(/^\+?[0-9\s-]{9,16}$/, "Enter a valid phone number"),
});

export async function signUpCustomer(_: any, fd: FormData) {
  if (fd.get("company")) return { error: "Could not sign up." };
  const p = schema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const { error } = await (await createClient()).auth.signUp({
    email: p.data.email, password: p.data.password,
    options: { data: { full_name: p.data.full_name, phone: p.data.phone, role: "customer" }, emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback` },
  });
  if (error) return { error: error.message };
  redirect("/signup?check=1");
}
