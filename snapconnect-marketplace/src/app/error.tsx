"use client";
import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw, Home } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Runtime boundary error:", error);
  }, [error]);

  return (
    <main className="mx-auto max-w-lg px-5 py-24 text-center">
      <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
        <AlertCircle className="h-7 w-7" />
      </div>
      <h1 className="font-serif text-3xl text-neutral-900">Something went wrong</h1>
      <p className="mt-3 text-sm text-neutral-600 leading-relaxed">
        We encountered an unexpected error while loading this page. You can try refreshing the action or return to the marketplace home.
      </p>
      <div className="mt-8 flex items-center justify-center gap-3">
        <button
          onClick={() => reset()}
          className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-5 py-2.5 text-xs font-medium text-neutral-800 transition hover:bg-neutral-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Try Again</span>
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-teal-900 px-6 py-2.5 text-xs font-medium text-white transition hover:bg-teal-950 shadow-sm"
        >
          <Home className="h-3.5 w-3.5" />
          <span>Return Home</span>
        </Link>
      </div>
    </main>
  );
}
