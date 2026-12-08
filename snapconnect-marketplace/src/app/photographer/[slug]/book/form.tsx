"use client";
import { useActionState } from "react";
import { submitInquiry } from "./actions";
import { EVENT_TYPES } from "@/lib/validation";

const i = "w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm";
const L = ({ t, children, full }: { t: string; children: React.ReactNode; full?: boolean }) => (<label className={`grid gap-1 text-sm ${full ? "md:col-span-2" : ""}`}><span className="text-neutral-600">{t}</span>{children}</label>);

export default function BookForm({ slug, user }: { slug: string; user: { name: string; email: string } | null }) {
  const [s, action, pending] = useActionState(submitInquiry, null as any);
  const today = new Date().toISOString().slice(0, 10);
  return (
    <form action={action} className="grid gap-4 md:grid-cols-2">
      <input type="hidden" name="slug" value={slug} />
      <input name="website_url" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
      <L t="Full name"><input name="customer_name" defaultValue={user?.name} required className={i} /></L>
      <L t="Email address"><input name="customer_email" type="email" defaultValue={user?.email} required className={i} /></L>
      <L t="Phone number"><input name="customer_phone" required className={i} /></L>
      <L t="WhatsApp number (optional)"><input name="customer_whatsapp" className={i} /></L>
      <L t="Event type"><select name="event_type" required className={i}>{EVENT_TYPES.map((t) => <option key={t}>{t}</option>)}</select></L>
      <L t="Event date"><input name="event_date" type="date" min={today} required className={i} /></L>
      <L t="Event city / location"><input name="event_location" required className={i} /></L>
      <L t="Event address (optional)"><input name="event_address" className={i} /></L>
      <L t="Duration (optional)"><input name="event_duration" placeholder="e.g. 6 hours" className={i} /></L>
      <L t="Estimated budget (optional)"><input name="budget" placeholder="e.g. PKR 60,000" className={i} /></L>
      <L t="Additional requirements" full><textarea name="requirements" rows={4} className={i} /></L>
      <L t="Preferred contact method"><select name="preferred_contact_method" className={i}><option value="whatsapp">WhatsApp</option><option value="phone">Phone</option><option value="email">Email</option></select></L>
      <div className="md:col-span-2 rounded-xl bg-neutral-100 p-4 text-xs leading-relaxed text-neutral-600">
        SnapConnect is a platform designed to connect customers with independent photographers. Submitting an inquiry does not constitute a confirmed booking or contractual agreement. All pricing discussions, negotiations, payments, cancellations, service arrangements, and agreements are handled directly between the customer and photographer. The platform does not provide photography services and does not guarantee the availability, quality, conduct, or performance of photographers. By submitting an inquiry, you acknowledge that you are communicating with an independent service provider.
      </div>
      <label className="md:col-span-2 flex items-start gap-3 text-sm"><input type="checkbox" name="accepted_disclaimer" required className="mt-1" />
        <span>I understand that this is a booking inquiry only and not a confirmed booking. The photographer will contact me directly to discuss availability, pricing, and other details.</span></label>
      {s?.error && <p role="alert" className="md:col-span-2 text-sm text-red-600">{s.error}</p>}
      <button disabled={pending} className="md:col-span-2 rounded-full bg-teal-800 py-3 text-white disabled:opacity-60">{pending ? "Sending…" : "Send Booking Inquiry"}</button>
    </form>
  );
}
