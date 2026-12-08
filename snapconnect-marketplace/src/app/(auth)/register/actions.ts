"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { admin } from "@/lib/supabase/admin";
import { registerSchema, slugify } from "@/lib/validation";
import { sendEmail, esc } from "@/lib/email";

export async function registerPhotographer(_: any, fd: FormData) {
  if (fd.get("company")) return { error: "Could not register." }; // honeypot
  const parsed = registerSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const v = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: v.email,
    password: v.password,
    options: {
      data: { full_name: v.full_name, phone: v.phone, role: "photographer" },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    },
  });
  if (error || !data.user) return { error: error?.message ?? "Could not register." };

  // The auth trigger has already created public.users. Create the profile with a unique slug.
  const db = admin();
  const base = slugify(v.profile_type === "studio" ? v.full_name : `${v.full_name}-photography`);
  let slug = base;
  for (let i = 0; i < 5; i++) {
    const { error: e } = await db.from("photographer_profiles").insert({
      user_id: data.user.id, slug, city: v.city, whatsapp: v.whatsapp, profile_type: v.profile_type,
      studio_name: v.profile_type === "studio" ? v.full_name : null,
    });
    if (!e) break;
    if (e.code !== "23505") return { error: "Could not create your profile. Please try again." };
    slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
  }
  if (process.env.ADMIN_NOTIFY_EMAIL) await sendEmail(process.env.ADMIN_NOTIFY_EMAIL, "New photographer registered", `<p>${esc(v.full_name)} (${esc(v.email)}), ${esc(v.city)} is waiting for approval.</p>`);
  redirect("/register?check=1");
}
