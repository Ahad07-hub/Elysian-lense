import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { currentUser, homeFor } from "@/lib/session";

async function login(fd: FormData) {
  "use server";
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: String(fd.get("email")), password: String(fd.get("password")) });
  if (error) redirect("/login?error=invalid");
  redirect(homeFor((await currentUser())?.role));
}

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <form action={login} className="mx-auto grid max-w-sm gap-3 py-16">
      <h1 className="font-serif text-3xl">Log in</h1>
      {error && <p role="alert" className="text-sm text-red-600">{error === "verification" ? "Verification failed. Request a new link." : "Email or password is incorrect."}</p>}
      <input name="email" type="email" placeholder="Email" required className="rounded-xl border px-3 py-2.5 text-sm" />
      <input name="password" type="password" placeholder="Password" required className="rounded-xl border px-3 py-2.5 text-sm" />
      <button className="rounded-full bg-teal-800 py-3 text-white">Log in</button>
      <p className="text-center text-sm text-neutral-600">New here? <a href="/signup" className="underline">Create an account</a></p>
    </form>
  );
}
