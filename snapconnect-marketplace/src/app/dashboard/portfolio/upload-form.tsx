"use client";
import { useActionState } from "react";
import { uploadMedia } from "./actions";

export default function UploadForm() {
  const [s, action, pending] = useActionState(uploadMedia, null as any);
  const i = "rounded-xl border px-3 py-2.5 text-sm";
  return (
    <form action={action} className="mb-8 grid gap-3 rounded-2xl border p-4 md:grid-cols-4">
      <input type="file" name="files" multiple accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" required className="md:col-span-4 text-sm" />
      <input name="title" placeholder="Title (optional)" className={i} />
      <input name="category" placeholder="Category e.g. Weddings" className={i} />
      <input name="album_name" placeholder="Album e.g. Hira & Ali" className={i} />
      <button disabled={pending} className="rounded-full bg-teal-800 py-2.5 text-white disabled:opacity-60">{pending ? "Uploading…" : "Upload"}</button>
      {s?.error && <p role="alert" className="md:col-span-4 text-sm text-red-600">{s.error}</p>}
      {s?.ok && <p className="md:col-span-4 text-sm text-green-700">Uploaded</p>}
      <p className="md:col-span-4 text-xs text-neutral-500">Images up to 8 MB (JPG, PNG, WebP). Videos up to 50 MB (MP4, WebM). Up to 10 files at a time.</p>
    </form>
  );
}
