"use client";
import Link from "next/link";
import { Suspense } from "react";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { signUpCustomer } from "./actions";

const i = "w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm";
function Form() {
  const [s, action, pending] = useActionState(signUpCustomer, null as any);
  if (useSearchParams().get("check")) return <div className="mx-auto max-w-md py-20 text-center"><h1 className="font-serif text-3xl">Check your email</h1><p className="mt-3 text-neutral-600">Open the verification link we sent to activate your account.</p></div>;
  return (
    <form action={action} className="mx-auto grid max-w-md gap-3 py-12">
      <h1 className="font-serif text-3xl">Create your account</h1>
      <p className="text-sm text-neutral-600">Track your inquiries in one place. You can also send inquiries without an account.</p>
      <input name="company" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
      <input name="full_name" placeholder="Full name" required className={i} />
      <input name="email" type="email" placeholder="Email" required className={i} />
      <input name="password" type="password" placeholder="Password (8+ characters)" required className={i} />
      <input name="phone" placeholder="Phone number" required className={i} />
      {s?.error && <p role="alert" className="text-sm text-red-600">{s.error}</p>}
      <button disabled={pending} className="rounded-full bg-teal-800 py-3 text-white disabled:opacity-60">{pending ? "Creating…" : "Sign up"}</button>
      <p className="text-center text-sm text-neutral-600">Are you a photographer? <Link href="/register" className="underline">Join here</Link></p>
    </form>
  );
}
export default function Page() { return <Suspense><Form /></Suspense>; }
