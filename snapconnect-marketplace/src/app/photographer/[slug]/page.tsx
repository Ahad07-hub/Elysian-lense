import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import Gallery from "@/components/gallery";

async function load(slug: string) {
  const supabase = await createClient();
  const { data: p } = await supabase.from("photographer_directory").select("*").eq("slug", slug).maybeSingle();
  if (!p) return null;
  const { data: items } = await supabase.from("portfolio_items").select("id, media_url, media_type, title, album_name, category").eq("photographer_id", p.id).order("display_order");
  return { p, items: items ?? [] };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const d = await load((await params).slug);
  if (!d) return { title: "Photographer not found" };
  const name = d.p.studio_name || d.p.full_name;
  return { title: `${name} – Photographer in ${d.p.city} | SnapConnect`, description: d.p.bio?.slice(0, 155), openGraph: { images: d.p.cover_image ? [d.p.cover_image] : [] } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await load(slug);
  if (!d) notFound();
  const { p, items } = d;
  const name = p.studio_name || p.full_name;
  const ld = { "@context": "https://schema.org", "@type": "LocalBusiness", name, image: p.cover_image ?? p.profile_image, address: { "@type": "PostalAddress", addressLocality: p.city, addressCountry: "PK" }, description: p.bio };
  const albums = Array.from(new Set(items.map((i: any) => i.album_name).filter(Boolean)));
  return (
    <main className="mx-auto max-w-5xl px-5 pb-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="aspect-[3/1] overflow-hidden rounded-3xl bg-neutral-200">{p.cover_image && <img src={p.cover_image} alt="" className="h-full w-full object-cover" />}</div>
      <div className="-mt-10 flex flex-wrap items-end justify-between gap-4 px-4">
        <div className="flex items-end gap-4">
          <div className="h-24 w-24 overflow-hidden rounded-full border-4 border-white bg-neutral-300">{p.profile_image && <img src={p.profile_image} alt={name} className="h-full w-full object-cover" />}</div>
          <div className="pb-1"><h1 className="font-serif text-3xl">{name}</h1><p className="text-sm text-neutral-600">{p.city}{p.experience ? ` · ${p.experience}` : ""}{p.verification_status === "verified" ? " · Verified" : ""}</p></div>
        </div>
        <Link href={`/photographer/${p.slug}/book`} className="rounded-full bg-teal-800 px-6 py-3 text-white">Book Now</Link>
      </div>
      <div className="mt-8 grid gap-10 md:grid-cols-[2fr_1fr]">
        <section>
          <h2 className="font-serif text-2xl">About</h2>
          <p className="mt-2 whitespace-pre-line text-neutral-700">{p.bio}</p>
          {!!p.styles?.length && <p className="mt-3 text-sm text-neutral-600">Style: {p.styles.join(", ")}</p>}
          {!!p.service_areas?.length && <p className="text-sm text-neutral-600">Serves: {p.service_areas.join(", ")}</p>}
        </section>
        <aside className="grid content-start gap-2 rounded-2xl border p-4 text-sm">
          {p.starting_price != null && <p>From <b>PKR {p.starting_price.toLocaleString()}</b> {p.price_unit}</p>}
          {!!p.specialties?.length && <p>{p.specialties.join(", ")}</p>}
          {p.availability_note && <p className="text-neutral-600">{p.availability_note}</p>}
          {p.phone && <p>Phone: {p.phone}</p>}
          {p.whatsapp && <a className="underline" href={`https://wa.me/${p.whatsapp.replace(/\D/g, "")}`}>WhatsApp</a>}
          {p.address && <p>{p.address}</p>}
          {p.instagram && <a className="underline" href={p.instagram} rel="noopener nofollow">Instagram</a>}
        </aside>
      </div>
      <section className="mt-12">
        <h2 className="mb-4 font-serif text-2xl">Portfolio{albums.length ? ` · ${albums.length} albums` : ""}</h2>
        {items.length ? <Gallery items={items as any} /> : <p className="text-neutral-500">This photographer hasn’t uploaded work yet.</p>}
      </section>
    </main>
  );
}
