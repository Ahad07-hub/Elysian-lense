"use client";
import { useActionState } from "react";
import { registerPhotographer } from "./actions";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

const input = "w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm";

function Form() {
  const [state, action, pending] = useActionState(registerPhotographer, null as any);
  const check = useSearchParams().get("check");
  if (check)
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <h1 className="font-serif text-3xl">Check your email</h1>
        <p className="mt-3 text-neutral-600">We sent a verification link. Open it to finish setting up your profile.</p>
      </div>
    );
  return (
    <form action={action} className="mx-auto grid max-w-md gap-3 py-12">
      <h1 className="font-serif text-3xl">Become a photographer on SnapConnect</h1>
      <input name="company" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
      <input name="full_name" placeholder="Full name" required className={input} />
      <input name="email" type="email" placeholder="Email" required className={input} />
      <input name="password" type="password" placeholder="Password (8+ characters)" required className={input} />
      <input name="phone" placeholder="Phone number" required className={input} />
      <input name="whatsapp" placeholder="WhatsApp number" required className={input} />
      <input name="city" placeholder="City" required className={input} />
      <select name="profile_type" className={input}><option value="photographer">Photographer</option><option value="studio">Photography Studio</option></select>
      {state?.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
      <button disabled={pending} className="rounded-full bg-teal-800 py-3 text-white disabled:opacity-60">{pending ? "Creating account…" : "Create account"}</button>
    </form>
  );
}
export default function Page() { return <Suspense><Form /></Suspense>; }
