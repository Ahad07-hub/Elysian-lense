import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { EVENT_TYPES } from "@/lib/validation";

const PAGE = 12;
const SORTS: Record<string, string> = { featured: "Featured", recent: "Recently Joined", price_asc: "Price: Low to High", price_desc: "Price: High to Low" };
type SP = Record<string, string | undefined>;

export default async function Page({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const supabase = await createClient();
  const [{ data: cities }, { data: cats }] = await Promise.all([supabase.from("cities").select("name").order("name"), supabase.from("categories").select("name").order("name")]);

  let q = supabase.from("photographer_directory").select("*", { count: "exact" });
  if (sp.q) q = q.or(`studio_name.ilike.%${sp.q.replace(/[,%()]/g, " ")}%,full_name.ilike.%${sp.q.replace(/[,%()]/g, " ")}%`);
  if (sp.city) q = q.eq("city", sp.city);
  if (sp.category) q = q.contains("specialties", [sp.category]);
  if (sp.event) q = q.contains("event_types", [sp.event]);
  if (sp.style) q = q.contains("styles", [sp.style.replace(/\b\w/g, (c) => c.toUpperCase())]);
  if (sp.min) q = q.gte("starting_price", Number(sp.min) || 0);
  if (sp.max) q = q.lte("starting_price", Number(sp.max) || 10_000_000);
  const sort = sp.sort ?? "featured";
  if (sort === "price_asc") q = q.order("starting_price", { ascending: true, nullsFirst: false });
  else if (sort === "price_desc") q = q.order("starting_price", { ascending: false, nullsFirst: false });
  else if (sort === "recent") q = q.order("created_at", { ascending: false });
  else q = q.order("featured", { ascending: false }).order("created_at", { ascending: false });
  const { data: list, count } = await q.range((page - 1) * PAGE, page * PAGE - 1);

  const ids = (list ?? []).map((p: any) => p.id);
  const { data: media } = ids.length ? await supabase.from("portfolio_items").select("photographer_id, media_url").in("photographer_id", ids).eq("media_type", "image").order("display_order") : { data: [] };
  const thumbs = (id: string) => (media ?? []).filter((m: any) => m.photographer_id === id).slice(0, 3);

  const pages = Math.ceil((count ?? 0) / PAGE);
  const href = (n: number) => `?${new URLSearchParams({ ...(Object.fromEntries(Object.entries(sp).filter(([, v]) => v)) as any), page: String(n) })}`;
  const i = "w-full rounded-xl border bg-white px-3 py-2 text-sm";

  const filters = (
    <form className="grid gap-3 text-sm">
      <input name="q" defaultValue={sp.q} placeholder="Search by name" className={i} />
      <select name="city" defaultValue={sp.city ?? ""} className={i}><option value="">Any city</option>{cities?.map((c: any) => <option key={c.name}>{c.name}</option>)}</select>
      <select name="category" defaultValue={sp.category ?? ""} className={i}><option value="">Any category</option>{cats?.map((c: any) => { const v = c.name.replace(/ Photography$/, ""); return <option key={v} value={v}>{c.name}</option>; })}</select>
      <select name="event" defaultValue={sp.event ?? ""} className={i}><option value="">Any event</option>{EVENT_TYPES.map((e) => <option key={e}>{e}</option>)}</select>
      <input name="style" defaultValue={sp.style} placeholder="Style e.g. Cinematic" className={i} />
      <div className="flex gap-2"><input name="min" type="number" min={0} defaultValue={sp.min} placeholder="Min PKR" className={i} /><input name="max" type="number" min={0} defaultValue={sp.max} placeholder="Max PKR" className={i} /></div>
      <select name="sort" defaultValue={sort} className={i}>{Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      <button className="rounded-full bg-teal-800 py-2.5 text-white">Apply filters</button>
      <Link href="/explore" className="text-center text-xs underline">Clear all</Link>
    </form>
  );

  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-5 py-10 md:grid-cols-[240px_1fr]">
      <aside className="hidden md:block">{filters}</aside>
      <details className="rounded-2xl border bg-white p-4 md:hidden"><summary className="cursor-pointer text-sm font-medium">Filters &amp; sort</summary><div className="mt-4">{filters}</div></details>
      <section>
        <h1 className="mb-1 font-serif text-3xl">Find photographers</h1>
        <p className="mb-6 text-sm text-neutral-500">{count ?? 0} photographer{count === 1 ? "" : "s"}</p>
        {!list?.length && <div className="rounded-2xl border border-dashed p-10 text-center text-neutral-500">No photographers match these filters. <Link href="/explore" className="underline">Clear filters</Link></div>}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {list?.map((p: any) => (
            <article key={p.id} className="overflow-hidden rounded-2xl border bg-white">
              <div className="grid h-44 grid-cols-3 gap-0.5 bg-neutral-200">
                {thumbs(p.id).map((m: any, n: number) => <img key={n} src={m.media_url} alt="" loading="lazy" className={`h-full w-full object-cover ${thumbs(p.id).length === 1 ? "col-span-3" : n === 0 ? "col-span-2 row-span-2" : ""}`} />)}
              </div>
              <div className="p-4">
                <div className="flex items-center gap-3"><div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-neutral-200">{p.profile_image && <img src={p.profile_image} alt="" className="h-full w-full object-cover" />}</div>
                  <div><b className="block text-sm">{p.studio_name || p.full_name}</b><span className="text-xs text-neutral-500">{p.city}</span></div></div>
                {p.bio && <p className="mt-3 line-clamp-2 text-sm text-neutral-600">{p.bio}</p>}
                <p className="mt-2 text-xs text-neutral-500">{p.specialties?.slice(0, 3).join(" · ")}</p>
                <div className="mt-3 flex items-center justify-between"><span className="text-xs text-neutral-500">{p.starting_price != null ? `From PKR ${p.starting_price.toLocaleString()}` : ""}</span>
                  <Link href={`/photographer/${p.slug}`} className="rounded-full border px-4 py-1.5 text-sm">View Profile</Link></div>
              </div>
            </article>
          ))}
        </div>
        {pages > 1 && <nav className="mt-8 flex items-center justify-center gap-4 text-sm" aria-label="Pagination">
          {page > 1 && <Link href={href(page - 1)}>← Previous</Link>}<span>Page {page} of {pages}</span>{page < pages && <Link href={href(page + 1)}>Next →</Link>}</nav>}
      </section>
    </main>
  );
}
