import Link from "next/link";
import { requireAdmin } from "@/lib/admin";

export default async function Layout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="mx-auto max-w-6xl px-5 py-8">
      <nav className="mb-8 flex flex-wrap gap-6 border-b pb-3 text-sm">
        <b>Admin</b><Link href="/admin">Photographers</Link><Link href="/admin/users">Users</Link><Link href="/admin/reports">Reports &amp; inquiries</Link>
        <Link href="/admin/content">Categories &amp; cities</Link><Link href="/admin/settings">Settings &amp; legal</Link>
      </nav>
      {children}
    </div>
  );
}
