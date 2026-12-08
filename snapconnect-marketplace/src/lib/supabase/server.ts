import { createMockClient } from "./mock-client";

// Demo mode: using mock client so the app runs without a real Supabase project.
// Replace this with the real implementation when you have Supabase credentials:
//
// import { createServerClient } from "@supabase/ssr";
// import { cookies } from "next/headers";
// export async function createClient() {
//   const store = await cookies();
//   return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
//     cookies: {
//       getAll: () => store.getAll(),
//       setAll: (list) => { try { list.forEach(({ name, value, options }) => store.set(name, value, options)); } catch {} },
//     },
//   });
// }

export async function createClient() {
  return createMockClient() as any;
}
