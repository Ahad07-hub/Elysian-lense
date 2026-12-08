import Link from "next/link";
import { revalidatePath } from "next/cache";
import { admin } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/admin";

async function act(fd: FormData) {
  "use server";
  await requireAdmin();
  const db = admin(), id = String(fd.get("id")), a = String(fd.get("a"));
  const { data: p } = await db.from("photographer_profiles").select("user_id, featured, verification_status").eq("id", id).single();
  if (!p) return;
  if (["approved", "rejected", "pending"].includes(a)) await db.from("photographer_profiles").update({ profile_status: a }).eq("id", id);
  if (a === "suspend") { await db.from("photographer_profiles").update({ profile_status: "suspended" }).eq("id", id); await db.from("users").update({ suspended: true }).eq("id", p.user_id); }
  if (a === "unsuspend") { await db.from("photographer_profiles").update({ profile_status: "approved" }).eq("id", id); await db.from("users").update({ suspended: false }).eq("id", p.user_id); }
  if (a === "feature") await db.from("photographer_profiles").update({ featured: !p.featured }).eq("id", id);
  if (a === "verify") await db.from("photographer_profiles").update({ verification_status: p.verification_status === "verified" ? "unverified" : "verified" }).eq("id", id);
  if (a === "remove") await db.auth.admin.deleteUser(p.user_id); // cascades to profile, portfolio, inquiries
  revalidatePath("/admin");
}

export default async function Page({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const s = (await searchParams).s ?? "pending";
  const db = admin();
  let q = db.from("photographer_profiles").select("id, slug, studio_name, city, profile_status, verification_status, featured, created_at, users(full_name, email, suspended)").order("created_at", { ascending: false }).limit(100);
  if (s !== "all") q = q.eq("profile_status", s);
  const { data: list } = await q;
  const B = ({ id, a, t, danger }: { id: string; a: string; t: string; danger?: boolean }) => (
    <form action={act}><input type="hidden" name="id" value={id} /><input type="hidden" name="a" value={a} /><button className={`rounded-full border px-3 py-1 text-xs ${danger ? "text-red-600" : ""}`}>{t}</button></form>);
  return (
    <>
      <div className="mb-6 flex gap-3 text-sm">{["pending", "approved", "rejected", "suspended", "all"].map((x) => <Link key={x} href={`?s=${x}`} className={`rounded-full border px-4 py-1.5 capitalize ${x === s ? "bg-neutral-900 text-white" : ""}`}>{x}</Link>)}</div>
      {!list?.length && <p className="text-neutral-500">Nothing here.</p>}
      <div className="grid gap-3">
        {list?.map((p: any) => (
          <article key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-white p-4 text-sm">
            <div><Link href={`/photographer/${p.slug}`} className="font-medium underline">{p.studio_name || p.users?.full_name}</Link>
              <p className="text-neutral-500">{p.users?.email} · {p.city} · {p.profile_status}{p.verification_status === "verified" ? " · verified" : ""}{p.featured ? " · featured" : ""}</p></div>
            <div className="flex flex-wrap gap-2">
              {p.profile_status !== "approved" && <B id={p.id} a="approved" t="Approve" />}
              {p.profile_status !== "rejected" && <B id={p.id} a="rejected" t="Reject" />}
              <B id={p.id} a="verify" t={p.verification_status === "verified" ? "Unverify" : "Verify"} />
              <B id={p.id} a="feature" t={p.featured ? "Unfeature" : "Feature"} />
              {p.profile_status === "suspended" ? <B id={p.id} a="unsuspend" t="Unsuspend" /> : <B id={p.id} a="suspend" t="Suspend" />}
              <B id={p.id} a="remove" t="Remove" danger />
            </div>
          </article>))}
      </div>
    </>
  );
}
