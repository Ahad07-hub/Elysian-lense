import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import BookForm from "./form";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: p } = await supabase.from("photographer_directory").select("slug, studio_name, full_name, city").eq("slug", slug).maybeSingle();
  if (!p) notFound();
  const { data: { user } } = await supabase.auth.getUser();
  const me = user ? (await supabase.from("users").select("full_name, email").eq("id", user.id).single()).data : null;
  return (
    <main className="mx-auto max-w-2xl px-5 py-10">
      <h1 className="font-serif text-3xl">Send an inquiry to {p.studio_name || p.full_name}</h1>
      <p className="mb-8 mt-2 text-neutral-600">{p.city} · This is not an instant booking. The photographer will reply to you directly.</p>
      <BookForm slug={p.slug} user={me ? { name: me.full_name, email: me.email } : null} />
    </main>
  );
}
