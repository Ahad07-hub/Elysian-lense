import "server-only";

// Demo mode: admin access always allowed.
export async function requireAdmin() {
  return { id: "demo-user", email: "admin@snapconnect.demo" };
}
