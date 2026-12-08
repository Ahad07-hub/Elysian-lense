import Link from "next/link";
import { Camera, MapPin, Search, ArrowRight, ShieldCheck, CheckCircle2, Sparkles, Heart } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { EVENT_TYPES } from "@/lib/validation";

type P = {
  id: string;
  slug: string;
  studio_name: string | null;
  full_name: string;
  city: string;
  specialties: string[];
  starting_price: number | null;
  price_unit: string | null;
  profile_image: string | null;
  verification_status?: string;
};

async function thumbs(supabase: any, ids: string[]) {
  if (!ids.length) return (_: string) => [] as string[];
  const { data } = await supabase
    .from("portfolio_items")
    .select("photographer_id, media_url")
    .in("photographer_id", ids)
    .eq("media_type", "image")
    .order("display_order");
  return (id: string) =>
    (data ?? [])
      .filter((m: any) => m.photographer_id === id)
      .slice(0, 3)
      .map((m: any) => m.media_url);
}

function PhotographerCard({ p, t }: { p: P; t: string[] }) {
  const name = p.studio_name || p.full_name;
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      {/* Portfolio Thumbnails Collage */}
      <div className="grid h-48 grid-cols-3 gap-0.5 bg-neutral-100 overflow-hidden">
        {t.length > 0 ? (
          t.map((u, n) => (
            <img
              key={n}
              src={u}
              alt=""
              loading="lazy"
              className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
                t.length === 1 ? "col-span-3" : n === 0 ? "col-span-2 row-span-2" : ""
              }`}
            />
          ))
        ) : (
          <div className="col-span-3 flex h-full items-center justify-center bg-neutral-100 text-neutral-400">
            <Camera className="h-8 w-8 stroke-1" />
          </div>
        )}
      </div>

      {/* Card Details */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-neutral-200 bg-neutral-100">
            {p.profile_image ? (
              <img src={p.profile_image} alt={name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-teal-900 text-sm font-semibold text-white">
                {name.charAt(0)}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h3 className="truncate font-semibold text-neutral-900 text-sm">{name}</h3>
              {p.verification_status === "verified" && (
                <ShieldCheck className="h-4 w-4 shrink-0 text-teal-800" />
              )}
            </div>
            <p className="flex items-center text-xs text-neutral-500">
              <MapPin className="mr-1 h-3 w-3" />
              {p.city}
            </p>
          </div>
        </div>

        {/* Specialties */}
        <p className="mt-3 text-xs text-neutral-600 line-clamp-1">
          {p.specialties?.length ? p.specialties.slice(0, 3).join(" · ") : "Photography & Visuals"}
        </p>

        {/* Price & Action */}
        <div className="mt-auto pt-4 flex items-center justify-between border-t border-neutral-100">
          <div>
            {p.starting_price != null ? (
              <div>
                <span className="text-[11px] text-neutral-400 block">Starting at</span>
                <span className="text-xs font-semibold text-neutral-900">
                  PKR {p.starting_price.toLocaleString()}
                </span>
                {p.price_unit && (
                  <span className="text-[10px] text-neutral-500 ml-1">/{p.price_unit.replace(/^per\s+/i, "")}</span>
                )}
              </div>
            ) : (
              <span className="text-xs text-neutral-500">Inquire for pricing</span>
            )}
          </div>
          <Link
            href={`/photographer/${p.slug}`}
            className="rounded-full border border-neutral-300 bg-neutral-50 px-3.5 py-1.5 text-xs font-medium text-neutral-800 transition hover:bg-neutral-900 hover:text-white hover:border-neutral-900"
          >
            View Profile
          </Link>
        </div>
      </div>
    </article>
  );
}

export default async function Home() {
  const supabase = await createClient();
  const [{ data: cities }, { data: cats }, { data: featured }, { data: recent }, { data: allPortfolios }] =
    await Promise.all([
      supabase.from("cities").select("name").order("name"),
      supabase.from("categories").select("name").order("name"),
      supabase
        .from("photographer_directory")
        .select("*")
        .order("featured", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(6),
      supabase
        .from("photographer_directory")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(4),
      supabase
        .from("portfolio_items")
        .select("id, media_url, title, album_name, category, photographer_id")
        .eq("media_type", "image")
        .order("display_order")
        .limit(8),
    ]);

  const allPhotogIds = [...(featured ?? []), ...(recent ?? [])].map((p) => p.id);
  const th = await thumbs(supabase, allPhotogIds);

  const selectStyle =
    "block w-full rounded-xl border-0 bg-transparent py-1.5 text-sm font-medium text-neutral-900 focus:ring-0 focus:outline-none";

  return (
    <main className="mx-auto max-w-6xl px-5">
      {/* Hero Section */}
      <section className="relative pt-12 pb-16 md:pt-20 md:pb-24">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-900/10 bg-teal-900/5 px-3 py-1 text-xs font-medium text-teal-900 mb-6">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Discover Top Visual Storytellers in Pakistan</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl tracking-tight leading-[1.08] text-neutral-950">
            Find the Perfect Photographer for Your Special Moments
          </h1>
          <p className="mt-5 max-w-2xl text-base sm:text-lg text-neutral-600 leading-relaxed">
            Discover talented photographers and videographers for weddings, events, portraits, fashion, and commercial shoots. Browse verified portfolios and connect directly.
          </p>
        </div>

        {/* Search Bar Form */}
        <div className="mt-10 max-w-4xl rounded-3xl border border-neutral-200/90 bg-white p-3 shadow-xl shadow-neutral-200/50">
          <form action="/explore" className="grid gap-2 md:grid-cols-[1fr_1fr_1fr_auto]">
            {/* City */}
            <div className="rounded-2xl bg-[#fbfaf8] p-3 text-left">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                City
              </label>
              <select name="city" className={selectStyle}>
                <option value="">Any City</option>
                {cities?.map((c: any) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Photography Category */}
            <div className="rounded-2xl bg-[#fbfaf8] p-3 text-left">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                Category
              </label>
              <select name="category" className={selectStyle}>
                <option value="">Any Category</option>
                {cats?.map((c: any) => {
                  const val = c.name.replace(/ Photography$/i, "");
                  return (
                    <option key={val} value={val}>
                      {c.name}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Event Type */}
            <div className="rounded-2xl bg-[#fbfaf8] p-3 text-left">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                Event Type
              </label>
              <select name="event" className={selectStyle}>
                <option value="">Any Event</option>
                {EVENT_TYPES.map((e) => (
                  <option key={e} value={e}>
                    {e}
                  </option>
                ))}
              </select>
            </div>

            {/* Submit Button */}
            <div className="flex items-center">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-teal-900 px-7 py-4 text-sm font-medium text-white transition hover:bg-teal-950 active:scale-95 shadow-md shadow-teal-900/20"
              >
                <Search className="h-4 w-4" />
                <span>Search Photographers</span>
              </button>
            </div>
          </form>
        </div>

        {/* Secondary Explore CTA */}
        <div className="mt-4 flex items-center gap-2 text-xs text-neutral-500">
          <span>Looking for all photographers?</span>
          <Link href="/explore" className="font-semibold text-teal-900 underline hover:text-teal-950">
            Explore All Photographers &rarr;
          </Link>
        </div>
      </section>

      {/* Popular Categories Section */}
      <section id="categories" className="py-12 border-t border-neutral-200">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-3xl text-neutral-900">Popular Categories</h2>
            <p className="mt-1 text-sm text-neutral-500">
              Browse curated photographers across popular event and specialty categories
            </p>
          </div>
          <Link href="/explore" className="text-xs font-semibold text-teal-900 hover:underline">
            View All Categories &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {cats?.map((c: any) => {
            const shortName = c.name.replace(/ Photography$/i, "");
            return (
              <Link
                key={c.name}
                href={`/explore?category=${encodeURIComponent(shortName)}`}
                className="group flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-4 transition duration-200 hover:-translate-y-0.5 hover:border-neutral-400 hover:shadow-sm"
              >
                <span className="text-sm font-medium text-neutral-900 group-hover:text-teal-900">
                  {c.name}
                </span>
                <span className="mt-4 text-[11px] text-neutral-400 flex items-center gap-1 group-hover:text-neutral-600">
                  <span>Explore</span>
                  <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Photographers Section */}
      <section className="py-12 border-t border-neutral-200">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-900 mb-1">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Handpicked Portfolios</span>
            </div>
            <h2 className="font-serif text-3xl text-neutral-900">Featured Photographers</h2>
            <p className="mt-1 text-sm text-neutral-500">
              Top-rated photographers recognized for consistent excellence and artistic vision
            </p>
          </div>
          <Link href="/explore" className="text-xs font-semibold text-teal-900 hover:underline">
            Browse All ({featured?.length || 0}) &rarr;
          </Link>
        </div>

        {featured?.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p: any) => (
              <PhotographerCard key={p.id} p={p as P} t={th(p.id)} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-neutral-300 p-12 text-center text-neutral-500">
            <Camera className="mx-auto h-10 w-10 text-neutral-300 mb-3" />
            <p>Photographers will appear here once profiles are approved.</p>
          </div>
        )}
      </section>

      {/* How It Works Section */}
      <section className="py-16 border-t border-neutral-200">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-serif text-3xl sm:text-4xl text-neutral-900">How It Works</h2>
          <p className="mt-2 text-sm text-neutral-600">
            A simple, transparent process connecting you directly with independent creatives
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "1. Browse and Compare",
              desc: "Filter photographers by city, specialty, and budget. View high-resolution galleries, full albums, and video reels to find the style that speaks to you.",
            },
            {
              step: "02",
              title: "2. Send a Booking Inquiry",
              desc: "Submit your event date, location, estimated budget, and custom requirements directly to the photographer with zero upfront fees or service markups.",
            },
            {
              step: "03",
              title: "3. Agree Directly",
              desc: "The photographer contacts you directly via WhatsApp, Phone, or Email. You negotiate terms, package deliverables, and arrange payment on your own terms.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="relative flex flex-col rounded-3xl border border-neutral-200/80 bg-white p-8 shadow-sm transition hover:shadow-md"
            >
              <span className="font-serif text-3xl font-light text-teal-900/30 mb-4">{item.step}</span>
              <h3 className="font-serif text-xl text-neutral-900">{item.title}</h3>
              <p className="mt-3 text-xs sm:text-sm text-neutral-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Portfolios Gallery Section */}
      {!!allPortfolios?.length && (
        <section className="py-12 border-t border-neutral-200">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-3xl text-neutral-900">Featured Portfolios</h2>
              <p className="mt-1 text-sm text-neutral-500">
                A glimpse into recent shoots, wedding stories, and editorial projects
              </p>
            </div>
            <Link href="/explore" className="text-xs font-semibold text-teal-900 hover:underline">
              Explore More Photos &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {allPortfolios.map((item: any) => (
              <div
                key={item.id}
                className="group relative aspect-square overflow-hidden rounded-2xl bg-neutral-100"
              >
                <img
                  src={item.media_url}
                  alt={item.title ?? ""}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition group-hover:opacity-100 p-4 flex flex-col justify-end">
                  <p className="text-xs font-medium text-white line-clamp-1">{item.title || "Portfolio Work"}</p>
                  {item.album_name && (
                    <p className="text-[10px] text-neutral-300">{item.album_name}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recently Joined Photographers Section */}
      {!!recent?.length && (
        <section className="py-12 border-t border-neutral-200">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-3xl text-neutral-900">Recently Joined Photographers</h2>
              <p className="mt-1 text-sm text-neutral-500">
                Fresh talent and newly verified studios on the platform
              </p>
            </div>
            <Link href="/explore?sort=recent" className="text-xs font-semibold text-teal-900 hover:underline">
              View All Recent &rarr;
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recent.map((p: any) => (
              <PhotographerCard key={p.id} p={p as P} t={th(p.id)} />
            ))}
          </div>
        </section>
      )}

      {/* Why Choose Our Platform Section */}
      <section className="py-16 border-t border-neutral-200">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-serif text-3xl sm:text-4xl text-neutral-900">Why Choose SnapConnect</h2>
          <p className="mt-2 text-sm text-neutral-600">
            A transparent platform built around the needs of clients and visual artists
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-neutral-200 bg-white p-6">
            <div className="h-10 w-10 rounded-xl bg-teal-900/10 flex items-center justify-center text-teal-900 mb-4">
              <Camera className="h-5 w-5" />
            </div>
            <h3 className="font-serif text-lg text-neutral-900">Authentic Portfolios</h3>
            <p className="mt-2 text-xs sm:text-sm text-neutral-600 leading-relaxed">
              Judge photographers by their actual work. Explore full wedding albums, portrait galleries, and cinematic reels without misleading stock graphics.
            </p>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-6">
            <div className="h-10 w-10 rounded-xl bg-teal-900/10 flex items-center justify-center text-teal-900 mb-4">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <h3 className="font-serif text-lg text-neutral-900">Direct Client Relationship</h3>
            <p className="mt-2 text-xs sm:text-sm text-neutral-600 leading-relaxed">
              No middleman or proprietary closed chats. Speak freely with the photographer over WhatsApp, phone, or email to tailor packages to your specific needs.
            </p>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-6">
            <div className="h-10 w-10 rounded-xl bg-teal-900/10 flex items-center justify-center text-teal-900 mb-4">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="font-serif text-lg text-neutral-900">Zero Inquiring Fees</h3>
            <p className="mt-2 text-xs sm:text-sm text-neutral-600 leading-relaxed">
              Submitting inquiries is 100% free for clients. We never add booking surcharges or hidden platform transaction cuts to your budget.
            </p>
          </div>
        </div>
      </section>

      {/* Become a Photographer CTA Banner */}
      <section className="my-12 overflow-hidden rounded-3xl bg-teal-900 p-8 sm:p-12 text-white shadow-xl shadow-teal-900/10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          <div className="max-w-xl">
            <span className="text-xs uppercase tracking-widest text-teal-200 font-semibold block mb-2">
              For Professional Photographers & Studios
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-white leading-tight">
              Grow Your Photography Business With High-Intent Clients
            </h2>
            <p className="mt-3 text-sm text-teal-100/90 leading-relaxed">
              Create your custom portfolio page, showcase high-res albums and cinematic videos, and start receiving direct inquiries from clients looking for your unique style.
            </p>
          </div>
          <div className="shrink-0">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-teal-950 transition hover:bg-neutral-100 hover:scale-105 active:scale-95 shadow-md"
            >
              <span>Become a Photographer</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
