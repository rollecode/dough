import { createRequire } from "module";

// Signs the caller in for web routes, whose session cookie otherwise needs a running Next.js server.
// Import it before the route under test.
const require = createRequire(import.meta.url);
let token = "";
const file = require.resolve("next/headers");
require.cache[file] = {
  id: file, filename: file, loaded: true,
  exports: { cookies: async () => ({ get: () => (token ? { value: token } : undefined) }) },
} as unknown as NodeJS.Module;

export async function signIn(userId: number): Promise<void> {
  const { createSession } = await import("@/lib/auth");
  token = await createSession(userId);
}

export const jsonRequest = (method: string, body: unknown) =>
  new Request("http://localhost/", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
