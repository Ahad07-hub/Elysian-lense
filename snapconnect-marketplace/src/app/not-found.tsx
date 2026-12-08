import Link from "next/link";
import { Camera, Compass, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-lg px-5 py-24 text-center">
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-900/10 text-teal-900">
        <Camera className="h-8 w-8 stroke-1" />
      </div>
      <span className="text-xs font-semibold uppercase tracking-widest text-teal-800">
        404 — Page Not Found
      </span>
      <h1 className="mt-2 font-serif text-4xl sm:text-5xl text-neutral-900">
        Lost in the Frame?
      </h1>
      <p className="mt-4 text-sm text-neutral-600 leading-relaxed">
        The photographer profile, inquiry, or page you were looking for doesn&apos;t exist or may have been updated.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-5 py-2.5 text-xs font-medium text-neutral-800 transition hover:bg-neutral-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return Home</span>
        </Link>
        <Link
          href="/explore"
          className="inline-flex items-center gap-2 rounded-full bg-teal-900 px-6 py-2.5 text-xs font-medium text-white transition hover:bg-teal-950 shadow-sm"
        >
          <Compass className="h-3.5 w-3.5" />
          <span>Find Photographers</span>
        </Link>
      </div>
    </main>
  );
}
