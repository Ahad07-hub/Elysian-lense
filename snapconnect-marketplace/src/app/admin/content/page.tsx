import { revalidatePath } from "next/cache";
import { admin } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/admin";
import { slugify } from "@/lib/validation";

async function add(fd: FormData) {
  "use server";
  await requireAdmin();
  const table = fd.get("t") === "cities" ? "cities" : "categories";
  const name = String(fd.get("name") ?? "").trim().slice(0, 60);
  if (name) await admin().from(table).insert({ name, slug: slugify(name) });
  revalidatePath("/admin/content");
}
async function del(fd: FormData) {
  "use server";
  await requireAdmin();
  const table = fd.get("t") === "cities" ? "cities" : "categories";
  await admin().from(table).delete().eq("id", String(fd.get("id")));
  revalidatePath("/admin/content");
}

export default async function Page() {
  await requireAdmin();
  const db = admin();
  const [{ data: cats }, { data: cities }] = await Promise.all([db.from("categories").select("*").order("name"), db.from("cities").select("*").order("name")]);
  const Block = ({ t, title, rows }: { t: string; title: string; rows: any[] | null }) => (
    <section><h2 className="mb-3 font-serif text-2xl">{title}</h2>
      <form action={add} className="mb-4 flex gap-2"><input type="hidden" name="t" value={t} /><input name="name" required placeholder="New name" className="rounded-xl border px-3 py-2 text-sm" /><button className="rounded-full bg-teal-800 px-4 text-sm text-white">Add</button></form>
      <div className="grid gap-1">{rows?.map((r: any) => <form key={r.id} action={del} className="flex justify-between rounded-lg border bg-white px-3 py-2 text-sm"><span>{r.name}</span><input type="hidden" name="t" value={t} /><input type="hidden" name="id" value={r.id} /><button className="text-red-600">Delete</button></form>)}</div></section>);
  return <div className="grid gap-10 md:grid-cols-2"><Block t="categories" title="Categories" rows={cats} /><Block t="cities" title="Cities" rows={cities} /></div>;
}
