"use client";
import { useState, useEffect, useMemo } from "react";

type Item = {
  id: string;
  media_url: string;
  media_type: "image" | "video";
  title: string | null;
  description?: string | null;
  category?: string | null;
  album_name: string | null;
};

export default function Gallery({ items }: { items: Item[] }) {
  const [selectedAlbum, setSelectedAlbum] = useState<string>("All");
  const [open, setOpen] = useState<number | null>(null);

  const albums = useMemo(() => {
    const list = new Set<string>();
    items.forEach((i) => {
      if (i.album_name) list.add(i.album_name);
      if (i.category) list.add(i.category);
    });
    return ["All", ...Array.from(list)];
  }, [items]);

  const filteredItems = useMemo(() => {
    if (selectedAlbum === "All") return items;
    return items.filter(
      (i) => i.album_name === selectedAlbum || i.category === selectedAlbum
    );
  }, [items, selectedAlbum]);

  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((o) => (o! + 1) % filteredItems.length);
      if (e.key === "ArrowLeft") setOpen((o) => (o! - 1 + filteredItems.length) % filteredItems.length);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, filteredItems.length]);

  return (
    <>
      {albums.length > 1 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {albums.map((album) => (
            <button
              key={album}
              onClick={() => {
                setSelectedAlbum(album);
                setOpen(null);
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                selectedAlbum === album
                  ? "bg-neutral-900 text-white"
                  : "bg-white border text-neutral-700 hover:border-neutral-400"
              }`}
            >
              {album}
            </button>
          ))}
        </div>
      )}

      <div className="columns-2 gap-4 md:columns-3 lg:columns-4">
        {filteredItems.map((m, n) => (
          <button
            key={m.id}
            onClick={() => setOpen(n)}
            className="group relative mb-4 block w-full overflow-hidden rounded-2xl bg-neutral-100 shadow-sm transition hover:shadow-md focus:outline-none"
            aria-label={`Open ${m.title ?? "media"}`}
          >
            {m.media_type === "image" ? (
              <img
                src={m.media_url}
                alt={m.title ?? ""}
                loading="lazy"
                className="w-full object-cover transition duration-300 group-hover:scale-[1.02]"
              />
            ) : (
              <div className="relative">
                <video src={m.media_url} muted preload="metadata" className="w-full object-cover" />
                <span className="absolute bottom-2 right-2 rounded-md bg-black/70 px-2 py-0.5 text-[11px] text-white">Video</span>
              </div>
            )}
            {m.title && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3 text-left opacity-0 transition group-hover:opacity-100">
                <p className="text-xs font-medium text-white">{m.title}</p>
                {m.album_name && <p className="text-[10px] text-neutral-300">{m.album_name}</p>}
              </div>
            )}
          </button>
        ))}
      </div>

      {open !== null && filteredItems[open] && (
        <div
          role="dialog"
          aria-modal
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 backdrop-blur-sm"
          onClick={() => setOpen(null)}
        >
          {/* Close button */}
          <button
            className="absolute right-6 top-6 z-10 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 transition"
            onClick={() => setOpen(null)}
            aria-label="Close"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Navigation previous */}
          {filteredItems.length > 1 && (
            <button
              className="absolute left-6 z-10 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 transition"
              onClick={(e) => {
                e.stopPropagation();
                setOpen((open - 1 + filteredItems.length) % filteredItems.length);
              }}
              aria-label="Previous"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}

          {/* Media Container */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-col items-center max-h-full max-w-5xl"
          >
            {filteredItems[open].media_type === "image" ? (
              <img
                src={filteredItems[open].media_url}
                alt={filteredItems[open].title ?? ""}
                className="max-h-[82vh] w-auto rounded-lg object-contain"
              />
            ) : (
              <video
                src={filteredItems[open].media_url}
                controls
                autoPlay
                className="max-h-[82vh] w-auto rounded-lg"
              />
            )}
            <div className="mt-3 text-center text-white">
              {filteredItems[open].title && <p className="font-medium text-sm">{filteredItems[open].title}</p>}
              {filteredItems[open].album_name && (
                <p className="text-xs text-neutral-400">Album: {filteredItems[open].album_name}</p>
              )}
            </div>
          </div>

          {/* Navigation next */}
          {filteredItems.length > 1 && (
            <button
              className="absolute right-6 z-10 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 transition"
              onClick={(e) => {
                e.stopPropagation();
                setOpen((open + 1) % filteredItems.length);
              }}
              aria-label="Next"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}
        </div>
      )}
    </>
  );
}
