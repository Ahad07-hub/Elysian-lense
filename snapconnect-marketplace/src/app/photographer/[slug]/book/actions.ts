"use server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { admin } from "@/lib/supabase/admin";
import { inquirySchema } from "@/lib/validation";
import { sendEmail, customerEmail, photographerEmail, esc } from "@/lib/email";

export async function submitInquiry(_: any, fd: FormData) {
  if (fd.get("website_url")) return { error: "Could not send your inquiry." }; // honeypot
  const parsed = inquirySchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { slug, accepted_disclaimer, ...v } = parsed.data;

  const db = admin();
  const { data: p } = await db.from("photographer_profiles").select("id, slug, studio_name, user_id, profile_status").eq("slug", slug).maybeSingle();
  if (!p || p.profile_status !== "approved") return { error: "This photographer is not available." };

  // Rate limits (DB-backed): per email per hour, and per email per photographer per day.
  const hour = new Date(Date.now() - 3600_000).toISOString(), day = new Date(Date.now() - 86400_000).toISOString();
  const [{ count: a }, { count: b }] = await Promise.all([
    db.from("booking_inquiries").select("id", { count: "exact", head: true }).eq("customer_email", v.customer_email).gte("created_at", hour),
    db.from("booking_inquiries").select("id", { count: "exact", head: true }).eq("customer_email", v.customer_email).eq("photographer_id", p.id).gte("created_at", day),
  ]);
  if ((a ?? 0) >= 5 || (b ?? 0) >= 2) return { error: "You have sent several inquiries recently. Please wait before sending another." };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: inq, error } = await db.from("booking_inquiries")
    .insert({ ...v, photographer_id: p.id, customer_user_id: user?.id ?? null, accepted_disclaimer: true })
    .select("*").single();
  if (error || !inq) return { error: "Could not save your inquiry. Please try again." };

  const { data: owner } = await db.from("users").select("email, full_name").eq("id", p.user_id).single();
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  const name = p.studio_name || owner?.full_name || "the photographer";
  await Promise.all([
    sendEmail(inq.customer_email, "Your Photography Inquiry Has Been Submitted", customerEmail(inq, name, `${site}/inquiry/${inq.inquiry_code}?t=${inq.tracking_token}`)),
    owner && sendEmail(owner.email, "New Photography Booking Inquiry", photographerEmail(inq, `${site}/dashboard/inquiries`)),
    process.env.ADMIN_NOTIFY_EMAIL && sendEmail(process.env.ADMIN_NOTIFY_EMAIL, "New inquiry on SnapConnect", `<p>${esc(inq.inquiry_code)}: ${esc(inq.customer_name)} to ${esc(name)} (${esc(inq.event_type)}, ${esc(inq.event_date)})</p>`),
  ]);
  redirect(`/inquiry/${inq.inquiry_code}?t=${inq.tracking_token}&new=1`);
}
