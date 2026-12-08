import "server-only";
import { createMockClient } from "./mock-client";

// Demo mode: using mock admin client.
// Replace with real admin client when you have Supabase credentials.
export const admin = () => createMockClient() as any;
