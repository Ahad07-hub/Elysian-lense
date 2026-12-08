import Link from "next/link";
import { requireRole } from "@/lib/session";
export default async function Layout({ children }: { children: React.ReactNode }) {
  await requireRole("photographer");
  return (
    <div className="mx-auto max-w-5xl px-5 py-8">
      <nav className="mb-8 flex gap-6 border-b pb-3 text-sm">
        <Link href="/dashboard">Overview</Link><Link href="/dashboard/profile">My Profile</Link>
        <Link href="/dashboard/portfolio">My Portfolio</Link><Link href="/dashboard/inquiries">Inquiries</Link>
      </nav>
      {children}
    </div>
  );
}
