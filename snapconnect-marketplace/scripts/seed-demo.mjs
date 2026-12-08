// Creates 3 approved demo photographers (no images; upload through the dashboard).
// Run: node --env-file=.env.local scripts/seed-demo.mjs
import { createClient } from "@supabase/supabase-js";
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const demo = [
  ["Ahmed Raza", "ahmed-wedding-photography", "Islamabad", ["Wedding", "Engagement"], ["Mehndi", "Barat", "Walima"], ["Cinematic", "Candid"], 45000, "per event"],
  ["Studio Noor", "studio-noor", "Lahore", ["Portrait", "Fashion"], ["Portrait", "Fashion"], ["Editorial"], 20000, "per shoot"],
  ["Sana Films", "sana-films", "Karachi", ["Videography", "Corporate"], ["Corporate", "Birthday"], ["Cinematic"], 60000, "per event"],
];
for (const [name, slug, city, specialties, event_types, styles, price, unit] of demo) {
  const email = `${slug}@demo.snapconnect.test`;
  const { data, error } = await db.auth.admin.createUser({ email, password: "Demo-pass-12345", email_confirm: true, user_metadata: { full_name: name, role: "photographer", phone: "+923001234567" } });
  if (error) { console.log(email, error.message); continue; }
  const { error: e2 } = await db.from("photographer_profiles").insert({ user_id: data.user.id, slug, studio_name: name, city, whatsapp: "+923001234567", bio: `${name} is a demo profile.`, specialties, event_types, styles, starting_price: price, price_unit: unit, profile_status: "approved", featured: true });
  console.log(email, e2?.message ?? "ok");
}
