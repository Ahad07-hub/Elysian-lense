import { revalidatePath } from "next/cache";
import { admin } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/admin";

async function resolve(fd: FormData) {
  "use server";
  await requireAdmin();
  await admin().from("reports").update({ resolved: true }).eq("id", String(fd.get("id")));
  revalidatePath("/admin/reports");
}

export default async function Page() {
  await requireAdmin();
  const db = admin();
  const [{ data: reports }, { data: recent }] = await Promise.all([
    db.from("reports").select("*, booking_inquiries(inquiry_code, customer_name, customer_email, requirements)").eq("resolved", false).order("created_at", { ascending: false }),
    db.from("booking_inquiries").select("inquiry_code, customer_name, customer_email, event_type, event_date, created_at, reported").order("created_at", { ascending: false }).limit(50),
  ]);
  return (
    <>
      <h1 className="mb-3 font-serif text-2xl">Open reports</h1>
      {!reports?.length && <p className="mb-8 text-neutral-500">No open reports.</p>}
      <div className="mb-10 grid gap-3">{reports?.map((r: any) => (
        <div key={r.id} className="rounded-xl border bg-white p-4 text-sm"><p><b>{r.reason}</b></p>
          {r.booking_inquiries && <p className="text-neutral-600">{r.booking_inquiries.inquiry_code} · {r.booking_inquiries.customer_name} · {r.booking_inquiries.customer_email}</p>}
          <form action={resolve} className="mt-2"><input type="hidden" name="id" value={r.id} /><button className="rounded-full border px-3 py-1 text-xs">Mark resolved</button></form></div>))}</div>
      <h2 className="mb-3 font-serif text-2xl">Latest inquiries</h2>
      <div className="grid gap-1 text-sm">{recent?.map((i: any) => <p key={i.inquiry_code} className="rounded-lg border bg-white px-3 py-2">{i.inquiry_code} · {i.customer_name} ({i.customer_email}) · {i.event_type} {i.event_date}{i.reported ? " · REPORTED" : ""}</p>)}</div>
    </>
  );
}
