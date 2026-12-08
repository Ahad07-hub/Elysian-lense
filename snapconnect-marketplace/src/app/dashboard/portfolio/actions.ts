"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { IMAGE_TYPES, VIDEO_TYPES, MAX_IMAGE, MAX_VIDEO } from "@/lib/validation";

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "video/mp4": "mp4", "video/webm": "webm" };

async function ctx() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("auth");
  const { data: p } = await supabase.from("photographer_profiles").select("id").eq("user_id", user.id).single();
  if (!p) throw new Error("profile");
  return { supabase, user, pid: p.id as string };
}

export async function uploadMedia(_: any, fd: FormData) {
  const { supabase, user, pid } = await ctx();
  const files = (fd.getAll("files") as File[]).filter((f) => f.size > 0).slice(0, 10);
  if (!files.length) return { error: "Choose at least one file." };
  const category = String(fd.get("category") ?? "").slice(0, 60) || null;
  const album = String(fd.get("album_name") ?? "").slice(0, 60) || null;
  const title = String(fd.get("title") ?? "").slice(0, 120) || null;
  const { data: last } = await supabase.from("portfolio_items").select("display_order").eq("photographer_id", pid).order("display_order", { ascending: false }).limit(1);
  let order = (last?.[0]?.display_order ?? -1) + 1;

  for (const f of files) {
    const isImg = IMAGE_TYPES.includes(f.type), isVid = VIDEO_TYPES.includes(f.type);
    if (!isImg && !isVid) return { error: `${f.name}: use JPG, PNG, WebP, MP4 or WebM.` };
    if (f.size > (isImg ? MAX_IMAGE : MAX_VIDEO)) return { error: `${f.name} is too large (images 8 MB, videos 50 MB).` };
    const path = `${user.id}/${crypto.randomUUID()}.${EXT[f.type]}`;
    const { error: up } = await supabase.storage.from("portfolio").upload(path, f, { contentType: f.type });
    if (up) return { error: `Upload failed for ${f.name}.` };
    const { data: pub } = supabase.storage.from("portfolio").getPublicUrl(path);
    await supabase.from("portfolio_items").insert({
      photographer_id: pid, title, category, album_name: album, media_url: pub.publicUrl,
      media_type: isImg ? "image" : "video", display_order: order++,
    });
  }
  revalidatePath("/dashboard/portfolio");
  return { ok: true };
}

const pathOf = (url: string) => url.split("/object/public/portfolio/")[1];

export async function deleteMedia(fd: FormData) {
  const { supabase, pid } = await ctx();
  const id = String(fd.get("id"));
  const { data: item } = await supabase.from("portfolio_items").select("media_url").eq("id", id).eq("photographer_id", pid).single();
  if (!item) return;
  const p = pathOf(item.media_url);
  if (p) {
    try {
      await supabase.storage.from("portfolio").remove([p]);
    } catch {}
  }
  await supabase.from("portfolio_items").delete().eq("id", id);
  revalidatePath("/dashboard/portfolio");
}

export async function setCover(fd: FormData) {
  const { supabase, pid } = await ctx();
  await supabase.from("photographer_profiles").update({ cover_image: String(fd.get("url")) }).eq("id", pid);
  revalidatePath("/dashboard/portfolio");
}

export async function moveMedia(fd: FormData) {
  const { supabase, pid } = await ctx();
  const id = String(fd.get("id")), dir = fd.get("dir") === "up" ? -1 : 1;
  const { data: items } = await supabase.from("portfolio_items").select("id, display_order").eq("photographer_id", pid).order("display_order");
  if (!items) return;
  const idx = items.findIndex((x: any) => x.id === id), other = items[idx + dir];
  if (idx < 0 || !other) return;
  await supabase.from("portfolio_items").update({ display_order: other.display_order }).eq("id", id);
  await supabase.from("portfolio_items").update({ display_order: items[idx].display_order }).eq("id", other.id);
  revalidatePath("/dashboard/portfolio");
}

export async function uploadAvatar(fd: FormData) {
  const { supabase, user, pid } = await ctx();
  const f = fd.get("avatar") as File;
  if (!f || !IMAGE_TYPES.includes(f.type) || f.size > 2 * 1024 * 1024) return;
  const path = `${user.id}/avatar-${Date.now()}.${EXT[f.type]}`;
  const { error } = await supabase.storage.from("avatars").upload(path, f, { contentType: f.type });
  if (error) return;
  await supabase.from("photographer_profiles").update({ profile_image: supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl }).eq("id", pid);
  revalidatePath("/dashboard/profile");
}
