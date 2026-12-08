import { createClient } from "@/lib/supabase/server";

export default async function Page() {
  const supabase = await createClient();
  const { data: p } = await supabase.from("photographer_profiles").select("id, slug, profile_status, view_count").single();
  const count = async (status?: string) => {
    let q = supabase.from("booking_inquiries").select("id", { count: "exact", head: true });
    if (status) q = q.eq("photographer_status", status);
    return (await q).count ?? 0;
  };
  const [total, fresh, accepted, declined] = await Promise.all([count(), count("new"), count("accepted"), count("declined")]);
  const stats = [["Total inquiries", total], ["New", fresh], ["Accepted", accepted], ["Declined", declined], ["Profile views", p?.view_count ?? 0]];
  return (
    <>
      {p?.profile_status !== "approved" && (
        <p className="mb-6 rounded-xl bg-amber-50 p-4 text-sm">Your profile is <b>{p?.profile_status}</b>. It becomes public after approval.</p>
      )}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        {stats.map(([l, n]) => (<div key={l as string} className="rounded-2xl border p-4"><div className="text-2xl font-medium">{n}</div><div className="text-sm text-neutral-500">{l}</div></div>))}
      </div>
    </>
  );
}
