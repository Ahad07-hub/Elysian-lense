import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DOCS } from "@/lib/legal";

export default async function Page({ params }: { params: Promise<{ doc: string }> }) {
  const d = DOCS[(await params).doc];
  if (!d) notFound();
  const supabase = await createClient();
  const { data: s } = await supabase.from("site_settings").select("value").eq("key", `doc_${d.key}`).maybeSingle();
  const body = (s?.value as any)?.text || d.body;
  const { data: c } = d.key === "contact" ? await supabase.from("site_settings").select("value").eq("key", "site").maybeSingle() : { data: null };
  return (
    <main className="mx-auto max-w-2xl px-5 py-12"><h1 className="mb-6 font-serif text-4xl">{d.title}</h1>
      <div className="whitespace-pre-line leading-relaxed text-neutral-700">{body}</div>
      {c && <p className="mt-4"><a className="underline" href={`mailto:${(c.value as any).contact_email}`}>{(c.value as any).contact_email}</a></p>}</main>
  );
}
