"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { admin } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { profileSchema } from "@/lib/validation";

export async function saveProfile(_: any, fd: FormData) {
  const parsed = profileSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Please log in again." };
  const flags = { public_phone: fd.get("public_phone") === "on", public_whatsapp: fd.get("public_whatsapp") === "on", public_address: fd.get("public_address") === "on" };
  const { error } = await supabase.from("photographer_profiles").update({ ...parsed.data, ...flags }).eq("user_id", user.id);
  if (error) return { error: "Could not save your profile." };
  revalidatePath("/dashboard/profile");
  return { ok: true };
}

export async function changePassword(_: any, fd: FormData) {
  const pw = String(fd.get("password") ?? "");
  if (pw.length < 8) return { error: "Use at least 8 characters" };
  const { error } = await (await createClient()).auth.updateUser({ password: pw });
  return error ? { error: error.message } : { ok: true };
}

export async function deleteAccount(fd: FormData) {
  if (fd.get("confirm") !== "DELETE") return;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  const db = admin();
  for (const bucket of ["avatars", "portfolio"]) {
    const { data: files } = await db.storage.from(bucket).list(user.id, { limit: 1000 });
    if (files?.length) await db.storage.from(bucket).remove(files.map((f: any) => `${user.id}/${f.name}`));
  }
  await db.auth.admin.deleteUser(user.id);
  await supabase.auth.signOut();
  redirect("/");
}
