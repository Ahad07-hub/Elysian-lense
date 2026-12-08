"use client";
import { useActionState } from "react";
import { saveProfile, changePassword } from "./actions";

const i = "w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm";
const L = ({ t, children }: { t: string; children: React.ReactNode }) => (<label className="grid gap-1 text-sm"><span className="text-neutral-600">{t}</span>{children}</label>);

export default function ProfileForm({ p }: { p: any }) {
  const [s, action, pending] = useActionState(saveProfile, null as any);
  const [pw, pwAction] = useActionState(changePassword, null as any);
  const j = (a: string[]) => (a ?? []).join(", ");
  return (
    <div className="grid gap-10">
      <form action={action} className="grid gap-4 md:grid-cols-2">
        <L t="Studio name"><input name="studio_name" defaultValue={p.studio_name ?? ""} className={i} /></L>
        <L t="City"><input name="city" defaultValue={p.city ?? ""} required className={i} /></L>
        <L t="WhatsApp number"><input name="whatsapp" defaultValue={p.whatsapp ?? ""} required className={i} /></L>
        <L t="Experience"><input name="experience" defaultValue={p.experience ?? ""} placeholder="e.g. 8 years" className={i} /></L>
        <div className="md:col-span-2"><L t="Biography"><textarea name="bio" rows={5} defaultValue={p.bio ?? ""} className={i} /></L></div>
        <L t="Address or service location"><input name="address" defaultValue={p.address ?? ""} className={i} /></L>
        <L t="Languages (comma separated)"><input name="languages" defaultValue={j(p.languages)} className={i} /></L>
        <L t="Specialties"><input name="specialties" defaultValue={j(p.specialties)} placeholder="Wedding, Portrait" className={i} /></L>
        <L t="Event types"><input name="event_types" defaultValue={j(p.event_types)} placeholder="Mehndi, Barat, Walima" className={i} /></L>
        <L t="Photography style"><input name="styles" defaultValue={j(p.styles)} placeholder="Cinematic, Candid" className={i} /></L>
        <L t="Service areas"><input name="service_areas" defaultValue={j(p.service_areas)} className={i} /></L>
        <L t="Starting price (PKR)"><input name="starting_price" type="number" min={0} defaultValue={p.starting_price ?? ""} className={i} /></L>
        <L t="Price unit"><input name="price_unit" defaultValue={p.price_unit ?? ""} placeholder="per event" className={i} /></L>
        <L t="Availability note"><input name="availability_note" defaultValue={p.availability_note ?? ""} className={i} /></L>
        <L t="Instagram link"><input name="instagram" defaultValue={p.instagram ?? ""} className={i} /></L>
        <L t="Facebook link"><input name="facebook" defaultValue={p.facebook ?? ""} className={i} /></L>
        <L t="Website link"><input name="website" defaultValue={p.website ?? ""} className={i} /></L>
        <fieldset className="md:col-span-2 grid gap-2 rounded-xl border p-4 text-sm">
          <legend className="px-1 text-neutral-600">Show publicly on my profile</legend>
          <label><input type="checkbox" name="public_phone" defaultChecked={p.public_phone} /> Phone number</label>
          <label><input type="checkbox" name="public_whatsapp" defaultChecked={p.public_whatsapp} /> WhatsApp number</label>
          <label><input type="checkbox" name="public_address" defaultChecked={p.public_address} /> Address</label>
        </fieldset>
        <div className="md:col-span-2 flex items-center gap-4">
          <button disabled={pending} className="rounded-full bg-teal-800 px-6 py-3 text-white disabled:opacity-60">Save changes</button>
          {s?.ok && <span className="text-sm text-green-700">Saved</span>}
          {s?.error && <span role="alert" className="text-sm text-red-600">{s.error}</span>}
        </div>
      </form>
      <form action={pwAction} className="flex max-w-sm items-end gap-3">
        <L t="New password"><input name="password" type="password" className={i} /></L>
        <button className="rounded-full border px-5 py-2.5 text-sm">Change password</button>
        {pw?.ok && <span className="text-sm text-green-700">Updated</span>}
        {pw?.error && <span className="text-sm text-red-600">{pw.error}</span>}
      </form>
    </div>
  );
}
