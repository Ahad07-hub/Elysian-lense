import { createClient } from "@/lib/supabase/server";
import { uploadAvatar } from "../portfolio/actions";
import { deleteAccount } from "./actions";
import ProfileForm from "./form";

export default async function Page() {
  const supabase = await createClient();
  const { data: p } = await supabase.from("photographer_profiles").select("*").single();
  if (!p) return <p>No profile found.</p>;
  return (
    <div className="grid gap-10">
      <form action={uploadAvatar} className="flex items-center gap-4">
        <div className="h-16 w-16 overflow-hidden rounded-full bg-neutral-200">{p.profile_image && <img src={p.profile_image} alt="" className="h-full w-full object-cover" />}</div>
        <input type="file" name="avatar" accept="image/jpeg,image/png,image/webp" required className="text-sm" />
        <button className="rounded-full border px-4 py-2 text-sm">Upload profile picture (max 2 MB)</button>
      </form>
      <ProfileForm p={p} />
      <form action={deleteAccount} className="rounded-2xl border border-red-200 p-4 text-sm">
        <p className="mb-2 font-medium text-red-700">Delete account</p>
        <p className="mb-3 text-neutral-600">This permanently removes your profile, portfolio and inquiries. Type DELETE to confirm.</p>
        <input name="confirm" className="rounded-xl border px-3 py-2" /> <button className="rounded-full border border-red-300 px-4 py-2 text-red-700">Delete my account</button>
      </form>
    </div>
  );
}
