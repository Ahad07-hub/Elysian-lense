import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { admin } from "@/lib/supabase/admin";

async function withdraw(fd: FormData) {
  "use server";
  const code = String(fd.get("code")), t = String(fd.get("t"));
  await admin().from("booking_inquiries").update({ inquiry_status: "withdrawn" })
    .eq("inquiry_code", code).eq("tracking_token", t).eq("inquiry_status", "pending_response").neq("photographer_status", "accepted");
  revalidatePath(`/inquiry/${code}`);
}

export default async function Page({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<{ t?: string; new?: string }> }) {
  const { code } = await params, { t, new: isNew } = await searchParams;
  if (!t) notFound();
  const db = admin();
  const { data: i } = await db.from("booking_inquiries").select("*, photographer_profiles(slug, studio_name)").eq("inquiry_code", code).eq("tracking_token", t).maybeSingle();
  if (!i) notFound();
  const pp = i.photographer_profiles as any;
  const canWithdraw = i.inquiry_status === "pending_response" && i.photographer_status !== "accepted";
  return (
    <main className="mx-auto max-w-xl px-5 py-14">
      {isNew && <><h1 className="font-serif text-3xl">Your inquiry has been submitted successfully!</h1>
        <p className="mt-3 text-neutral-700">Your inquiry has been sent to the photographer. Please wait for their response via email, phone, or WhatsApp. <b>Your booking is not confirmed yet.</b></p></>}
      {!isNew && <h1 className="font-serif text-3xl">Inquiry {i.inquiry_code}</h1>}
      <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
        <dt className="text-neutral-500">Inquiry ID</dt><dd>{i.inquiry_code}</dd>
        <dt className="text-neutral-500">Submitted</dt><dd>{new Date(i.created_at).toLocaleString("en-GB", { timeZone: "Asia/Karachi" })}</dd>
        <dt className="text-neutral-500">Status</dt><dd>{i.inquiry_status === "withdrawn" ? "Withdrawn" : "Pending Response"}</dd>
        <dt className="text-neutral-500">Event</dt><dd>{i.event_type}, {i.event_date}, {i.event_location}</dd>
      </dl>
      <p className="mt-4 text-xs text-neutral-500">Save this page’s link to check your inquiry later.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href={`/photographer/${pp.slug}`} className="rounded-full border px-5 py-2.5 text-sm">View Photographer Profile</Link>
        <Link href="/" className="rounded-full bg-teal-800 px-5 py-2.5 text-sm text-white">Return to Homepage</Link>
        {canWithdraw && <form action={withdraw}><input type="hidden" name="code" value={i.inquiry_code} /><input type="hidden" name="t" value={t} /><button className="px-3 py-2.5 text-sm text-red-600 underline">Withdraw inquiry</button></form>}
      </div>
    </main>
  );
}
