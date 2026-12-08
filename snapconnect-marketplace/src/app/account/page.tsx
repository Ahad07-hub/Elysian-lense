import Link from "next/link";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/session";

async function saveProfile(fd: FormData) {
  "use server";
  const name = String(fd.get("full_name") ?? "").trim().slice(0, 80), phone = String(fd.get("phone") ?? "").trim();
  if (name.length < 2 || !/^\+?[0-9\s-]{9,16}$/.test(phone)) return;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) await supabase.from("users").update({ full_name: name, phone }).eq("id", user.id);
  revalidatePath("/account");
}

export default async function Page() {
  const me = await requireRole("customer");
  const supabase = await createClient();
  const { data: list } = await supabase.from("booking_inquiries").select("inquiry_code, tracking_token, event_type, event_date, inquiry_status, photographer_status, created_at, photographer_profiles(slug, studio_name)").order("created_at", { ascending: false });
  const i = "rounded-xl border bg-white px-3 py-2 text-sm";
  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="mb-6 font-serif text-3xl">My account</h1>
      <form action={saveProfile} className="mb-10 flex flex-wrap items-end gap-3">
        <label className="grid gap-1 text-sm">Full name<input name="full_name" defaultValue={me.full_name} className={i} /></label>
        <label className="grid gap-1 text-sm">Phone<input name="phone" defaultValue={me.phone ?? ""} className={i} /></label>
        <button className="rounded-full bg-teal-800 px-5 py-2.5 text-sm text-white">Save</button>
      </form>
      <h2 className="mb-3 font-serif text-2xl">My inquiries</h2>
      {!list?.length && <p className="text-neutral-500">You haven’t sent any inquiries while logged in. <Link href="/explore" className="underline">Find photographers</Link></p>}
      <div className="grid gap-3">{list?.map((q: any) => (
        <div key={q.inquiry_code} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-white p-4 text-sm">
          <div><b>{q.photographer_profiles?.studio_name || "Photographer"}</b><p className="text-neutral-500">{q.event_type} · {q.event_date} · {q.inquiry_code} · {q.inquiry_status === "withdrawn" ? "Withdrawn" : "Pending response"}</p></div>
          <div className="flex gap-3"><Link className="underline" href={`/photographer/${q.photographer_profiles?.slug}`}>Profile</Link><Link className="underline" href={`/inquiry/${q.inquiry_code}?t=${q.tracking_token}`}>Details</Link></div>
        </div>))}</div>
    </main>
  );
}
