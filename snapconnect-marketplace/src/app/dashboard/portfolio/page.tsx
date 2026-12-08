import { createClient } from "@/lib/supabase/server";
import { deleteMedia, setCover, moveMedia } from "./actions";
import UploadForm from "./upload-form";

export default async function Page() {
  const supabase = await createClient();
  const { data: p } = await supabase.from("photographer_profiles").select("id, cover_image").single();
  const { data: items } = await supabase.from("portfolio_items").select("*").eq("photographer_id", p?.id).order("display_order");
  return (
    <>
      <UploadForm />
      {!items?.length && <p className="text-neutral-500">No work yet. Upload your first photos to appear in search.</p>}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {items?.map((m: any) => (
          <div key={m.id} className="overflow-hidden rounded-2xl border">
            {m.media_type === "image" ? <img src={m.media_url} alt={m.title ?? ""} loading="lazy" className="aspect-square w-full object-cover" /> : <video src={m.media_url} className="aspect-square w-full object-cover" muted />}
            <div className="flex flex-wrap gap-2 p-2 text-xs">
              {m.media_type === "image" && <form action={setCover}><input type="hidden" name="url" value={m.media_url} /><button>{p?.cover_image === m.media_url ? "Cover ✓" : "Set cover"}</button></form>}
              <form action={moveMedia}><input type="hidden" name="id" value={m.id} /><button name="dir" value="up" aria-label="Move earlier">↑</button> <button name="dir" value="down" aria-label="Move later">↓</button></form>
              <form action={deleteMedia}><input type="hidden" name="id" value={m.id} /><button className="text-red-600">Delete</button></form>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
