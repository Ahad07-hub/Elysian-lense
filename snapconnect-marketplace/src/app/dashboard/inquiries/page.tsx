import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { admin } from "@/lib/supabase/admin";
import { sendEmail, esc } from "@/lib/email";

const STATUSES = ["contacted", "accepted", "declined", "archived"] as const;

async function setStatus(fd: FormData) {
  "use server";
  const status = String(fd.get("status"));
  if (!(STATUSES as readonly string[]).includes(status)) return;
  const supabase = await createClient();
  await supabase.from("booking_inquiries").update({ photographer_status: status }).eq("id", String(fd.get("id")));
  revalidatePath("/dashboard/inquiries");
}

async function report(fd: FormData) {
  "use server";
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const id = String(fd.get("id"));
  const { data: i } = await supabase.from("booking_inquiries").select("id, photographer_id, inquiry_code").eq("id", id).single(); // RLS: own inquiries only
  if (!user || !i) return;
  const db = admin();
  await db.from("booking_inquiries").update({ reported: true }).eq("id", i.id);
  await db.from("reports").insert({ reporter_id: user.id, photographer_id: i.photographer_id, inquiry_id: i.id, reason: "Reported as spam or suspicious by photographer" });
  if (process.env.ADMIN_NOTIFY_EMAIL) await sendEmail(process.env.ADMIN_NOTIFY_EMAIL, "Inquiry reported on SnapConnect", `<p>Inquiry ${esc(i.inquiry_code)} was reported as suspicious.</p>`);
  revalidatePath("/dashboard/inquiries");
}

export default async function Page({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const archived = (await searchParams).show === "archived";
  const supabase = await createClient();
  let q = supabase.from("booking_inquiries").select("*").order("created_at", { ascending: false }).limit(100);
  q = archived ? q.eq("photographer_status", "archived") : q.neq("photographer_status", "archived");
  const { data: list } = await q;
  return (
    <>
      <div className="mb-6 flex items-center justify-between"><h1 className="font-serif text-2xl">{archived ? "Archived inquiries" : "Booking inquiries"}</h1>
        <a className="text-sm underline" href={archived ? "/dashboard/inquiries" : "?show=archived"}>{archived ? "Back to inbox" : "View archived"}</a></div>
      <p className="mb-6 text-xs text-neutral-500">Statuses are for your own tracking. Changing one does not notify or confirm anything to the customer.</p>
      {!list?.length && <p className="text-neutral-500">No inquiries here yet.</p>}
      <div className="grid gap-4">
        {list?.map((i: any) => (
          <article key={i.id} className="rounded-2xl border bg-white p-5 text-sm">
            <div className="flex flex-wrap justify-between gap-2"><b>{i.customer_name}</b><span className="text-neutral-500">{i.inquiry_code} · {i.photographer_status}{i.inquiry_status === "withdrawn" ? " · withdrawn by customer" : ""}</span></div>
            <p className="mt-2">{i.event_type} · {i.event_date} · {i.event_location}{i.event_address ? `, ${i.event_address}` : ""}</p>
            <p className="text-neutral-600">{[i.event_duration && `Duration: ${i.event_duration}`, i.budget && `Budget: ${i.budget}`].filter(Boolean).join(" · ")}</p>
            {i.requirements && <p className="mt-2 whitespace-pre-line text-neutral-700">{i.requirements}</p>}
            <p className="mt-3 flex flex-wrap gap-4"><a className="underline" href={`mailto:${i.customer_email}`}>{i.customer_email}</a><a className="underline" href={`tel:${i.customer_phone}`}>{i.customer_phone}</a>
              {(i.customer_whatsapp || i.customer_phone) && <a className="underline" href={`https://wa.me/${(i.customer_whatsapp || i.customer_phone).replace(/\D/g, "")}`}>WhatsApp</a>}
              <span className="text-neutral-500">Prefers {i.preferred_contact_method}</span></p>
            <form action={setStatus} className="mt-4 flex flex-wrap gap-2"><input type="hidden" name="id" value={i.id} />
              {STATUSES.map((s) => <button key={s} name="status" value={s} className="rounded-full border px-3 py-1.5 capitalize">Mark {s}</button>)}</form>
            {!i.reported ? <form action={report} className="mt-2"><input type="hidden" name="id" value={i.id} /><button className="text-xs text-red-600 underline">Report as spam</button></form> : <p className="mt-2 text-xs text-neutral-500">Reported to admin</p>}
          </article>
        ))}
      </div>
    </>
  );
}
