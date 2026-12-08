import { revalidatePath } from "next/cache";
import { admin } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/admin";
import { DOCS } from "@/lib/legal";

async function save(fd: FormData) {
  "use server";
  await requireAdmin();
  const db = admin(), now = new Date().toISOString();
  await db.from("site_settings").upsert({ key: "site", value: { name: String(fd.get("name")).slice(0, 60), contact_email: String(fd.get("contact_email")).slice(0, 120) }, updated_at: now });
  for (const d of Object.values(DOCS)) {
    const t = String(fd.get(`doc_${d.key}`) ?? "").slice(0, 30000);
    await db.from("site_settings").upsert({ key: `doc_${d.key}`, value: { text: t }, updated_at: now });
  }
  revalidatePath("/", "layout");
}

export default async function Page() {
  await requireAdmin();
  const { data } = await admin().from("site_settings").select("key, value");
  const get = (k: string) => (data?.find((r: any) => r.key === k)?.value as any) ?? {};
  const i = "w-full rounded-xl border bg-white px-3 py-2 text-sm";
  return (
    <form action={save} className="grid max-w-3xl gap-4">
      <label className="grid gap-1 text-sm">Website name<input name="name" defaultValue={get("site").name ?? "SnapConnect"} className={i} /></label>
      <label className="grid gap-1 text-sm">Contact email<input name="contact_email" defaultValue={get("site").contact_email ?? ""} className={i} /></label>
      {Object.values(DOCS).map((d) => (
        <label key={d.key} className="grid gap-1 text-sm">{d.title}<textarea name={`doc_${d.key}`} rows={6} defaultValue={get(`doc_${d.key}`).text ?? d.body} className={i} /></label>))}
      <p className="text-xs text-neutral-500">Have your legal text reviewed by a qualified lawyer, including under Pakistani law, before launch. Logo and email provider settings are configured through environment variables.</p>
      <button className="w-fit rounded-full bg-teal-800 px-6 py-3 text-white">Save settings</button>
    </form>
  );
}
