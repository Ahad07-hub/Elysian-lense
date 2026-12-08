import { revalidatePath } from "next/cache";
import { admin } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/admin";

async function toggle(fd: FormData) {
  "use server";
  const me = await requireAdmin();
  const id = String(fd.get("id"));
  if (id === me.id) return; // cannot suspend yourself
  await admin().from("users").update({ suspended: fd.get("to") === "1" }).eq("id", id);
  revalidatePath("/admin/users");
}

export default async function Page() {
  await requireAdmin();
  const { data: users } = await admin().from("users").select("*").order("created_at", { ascending: false }).limit(200);
  return (
    <div className="grid gap-2">
      {users?.map((u: any) => (
        <div key={u.id} className="flex items-center justify-between rounded-xl border bg-white p-3 text-sm">
          <span>{u.full_name} · {u.email} · <i>{u.role}</i>{u.suspended ? " · suspended" : ""}</span>
          {u.role !== "admin" && <form action={toggle}><input type="hidden" name="id" value={u.id} /><button name="to" value={u.suspended ? "0" : "1"} className="rounded-full border px-3 py-1 text-xs">{u.suspended ? "Reinstate" : "Suspend"}</button></form>}
        </div>))}
    </div>
  );
}
