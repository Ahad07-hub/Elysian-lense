import "./globals.css";
import Link from "next/link";
import { Camera } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { currentUser, homeFor } from "@/lib/session";

export const metadata = {
  title: {
    default: "ElysianLense – Find the Perfect Photographer for Your Special Moments",
    template: "%s | ElysianLense",
  },
  description:
    "Discover talented photographers and videographers for weddings, events, portraits, and more. Compare portfolios and send booking inquiries directly.",
};

async function logout() {
  "use server";
  const { redirect } = await import("next/navigation");
  await (await createClient()).auth.signOut();
  redirect("/");
}

export default async function Root({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const me = await currentUser();
  const { data: site } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "site")
    .maybeSingle();
  const siteName: string = (site?.value as any)?.name || "ElysianLense";

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-[#fbfaf8] text-neutral-900 antialiased selection:bg-teal-900 selection:text-white">
        {/* Navigation Header */}
        <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-[#fbfaf8]/90 backdrop-blur-md">
          <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5">
            {/* Brand Logo */}
            <Link href="/" className="flex items-center gap-2 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-900 text-white transition group-hover:scale-105">
                <Camera className="h-5 w-5" />
              </div>
              <span className="font-serif text-2xl tracking-tight text-neutral-900">
                {siteName}
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="flex items-center gap-6 text-sm">
              <Link
                href="/explore"
                className="hidden font-medium text-neutral-700 transition hover:text-neutral-950 sm:inline"
              >
                Find Photographers
              </Link>
              <Link
                href="/#categories"
                className="hidden font-medium text-neutral-700 transition hover:text-neutral-950 md:inline"
              >
                Categories
              </Link>
              <Link
                href="/register"
                className="hidden font-medium text-teal-800 hover:text-teal-950 sm:inline"
              >
                Become a Photographer
              </Link>

              {me ? (
                <div className="flex items-center gap-3">
                  <Link
                    href={homeFor(me.role)}
                    className="rounded-full border border-neutral-300 bg-white px-4 py-1.5 text-xs font-medium text-neutral-800 transition hover:border-neutral-400"
                  >
                    {me.role === "admin"
                      ? "Admin Panel"
                      : me.role === "customer"
                      ? "My Account"
                      : "Photographer Dashboard"}
                  </Link>
                  <form action={logout}>
                    <button className="text-xs text-neutral-500 hover:text-neutral-900">
                      Log out
                    </button>
                  </form>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Link
                    href="/login"
                    className="font-medium text-neutral-700 transition hover:text-neutral-950"
                  >
                    Login
                  </Link>
                  <Link
                    href="/signup"
                    className="rounded-full bg-teal-900 px-4 py-2 text-xs font-medium text-white transition hover:bg-teal-950"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </nav>
          </div>
        </header>

        {/* Main Content Area */}
        <div className="flex-1">{children}</div>

        {/* Global Footer */}
        <footer className="mt-20 border-t border-neutral-200 bg-[#f7f5f0] px-5 py-12 text-sm text-neutral-600">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-8 md:grid-cols-4 pb-10 border-b border-neutral-200">
              {/* Brand & Description */}
              <div className="md:col-span-2">
                <Link href="/" className="flex items-center gap-2 mb-3">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-900 text-white">
                    <Camera className="h-4 w-4" />
                  </div>
                  <span className="font-serif text-xl text-neutral-900">{siteName}</span>
                </Link>
                <p className="max-w-md text-xs leading-relaxed text-neutral-600">
                  Connecting customers with Pakistan&apos;s leading independent wedding, portrait, event, and commercial photographers. Browse portfolios, compare styles, and send direct booking inquiries.
                </p>
                {/* Social Media Links */}
                <div className="mt-4 flex gap-4 text-xs font-medium text-neutral-700">
                  <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="hover:text-neutral-950 underline">Instagram</a>
                  <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="hover:text-neutral-950 underline">Facebook</a>
                  <a href="https://pinterest.com" target="_blank" rel="noopener noreferrer" className="hover:text-neutral-950 underline">Pinterest</a>
                  <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="hover:text-neutral-950 underline">Twitter / X</a>
                </div>
              </div>

              {/* Quick Links */}
              <div>
                <h4 className="mb-3 font-semibold text-xs uppercase tracking-wider text-neutral-900">Discover</h4>
                <ul className="space-y-2 text-xs">
                  <li><Link href="/explore" className="hover:underline">Find Photographers</Link></li>
                  <li><Link href="/#categories" className="hover:underline">Photography Categories</Link></li>
                  <li><Link href="/register" className="hover:underline">Become a Photographer</Link></li>
                  <li><Link href="/about" className="hover:underline">About Us</Link></li>
                  <li><Link href="/faq" className="hover:underline">Frequently Asked Questions</Link></li>
                  <li><Link href="/contact" className="hover:underline">Contact Support</Link></li>
                </ul>
              </div>

              {/* Legal & Compliance */}
              <div>
                <h4 className="mb-3 font-semibold text-xs uppercase tracking-wider text-neutral-900">Legal & Terms</h4>
                <ul className="space-y-2 text-xs">
                  <li><Link href="/terms" className="hover:underline">Terms & Conditions</Link></li>
                  <li><Link href="/privacy" className="hover:underline">Privacy Policy</Link></li>
                  <li><Link href="/photographer-agreement" className="hover:underline">Photographer Agreement</Link></li>
                  <li><Link href="/booking-disclaimer" className="hover:underline">Booking Inquiry Disclaimer</Link></li>
                </ul>
              </div>
            </div>

            {/* Platform Responsibility Disclaimer */}
            <div className="mt-8 text-xs leading-relaxed text-neutral-500">
              <p className="mb-2">
                <strong>Platform Disclaimer:</strong> {siteName} is a discovery platform designed to connect customers with independent photographers. Submitting an inquiry does not constitute a confirmed booking or contractual agreement. All pricing discussions, negotiations, payments, cancellations, and service arrangements are handled directly between the customer and photographer. The platform does not provide photography services and does not guarantee availability, quality, conduct, or performance of photographers.
              </p>
              <p className="text-[11px] text-neutral-400">
                &copy; {new Date().getFullYear()} {siteName}. All rights reserved. Registered under applicable e-commerce and electronic transaction standards.
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
