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

let apiKey = "";

// A request to a /api/v1 route with a key of user 1.
export async function apiRequest(path: string, body?: unknown): Promise<Request> {
  if (!apiKey) {
    const [{ generateApiKey }, { getDb }] = await Promise.all([import("@/lib/api-auth"), import("@/lib/db")]);
    const { key, prefix, hash } = generateApiKey();
    getDb().prepare("INSERT INTO api_keys (user_id, name, key_prefix, key_hash, scopes) VALUES (1, 'test', ?, ?, 'read,write')").run(prefix, hash);
    apiKey = key;
  }
  const headers = { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" };
  return new Request(`http://localhost${path}`, body === undefined ? { headers } : { method: "POST", headers, body: JSON.stringify(body) });
}
