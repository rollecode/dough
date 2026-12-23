import { test } from "node:test";
import assert from "node:assert/strict";
import { createUser, createSession, verifySession } from "@/lib/auth";
import { deleteAccount } from "@/lib/account";
import { changePassword, endAllAccess } from "@/lib/password";
import { enableTwoStep, disableTwoStep, twoStepStatus } from "@/lib/two-step";
import { base32, newTotpSecret, totpCode, matchingStep, stepAt } from "@/lib/totp";
import { safeNextUrl } from "@/lib/safe-next";
import { registerClient, issueCode, exchangeCode, authenticateAccessToken, getClient } from "@/lib/oauth";
import { getDb } from "@/lib/db";
import { createHash } from "crypto";

const PASSWORD = "correct-horse-battery";

async function signIn(body: Record<string, string>, ip = "198.51.100.1", cookie = "") {
  const { POST } = await import("@/app/api/auth/login/route");
  return POST(new Request("http://localhost/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": ip, cookie },
    body: JSON.stringify(body),
  }));
}

function count(values: unknown[], wanted: unknown) {
  return values.filter((v) => v === wanted).length;
}

test("simultaneous sign-ins cannot get past the attempt limit", async () => {
  createUser("burst@example.com", PASSWORD, "Burst");
  const statuses = (await Promise.all(Array.from({ length: 12 }, () => signIn({ email: "burst@example.com", password: "wrong" })))).map((r) => r.status);
  assert.equal(count(statuses, 401), 5);
  assert.equal(count(statuses, 429), 7);
});

test("simultaneous password checks on account deletion cannot get past the limit", async () => {
  const id = Number(createUser("burst-delete@example.com", PASSWORD, "Burst"));
  const outcomes = await Promise.all(Array.from({ length: 12 }, () => deleteAccount(id, "wrong")));
  assert.equal(count(outcomes, "wrong-password"), 5);
  assert.equal(count(outcomes, "too-many-attempts"), 7);
});

test("signing in correctly never uses up the account's attempts", async () => {
  createUser("often@example.com", PASSWORD, "Often");
  for (let i = 0; i < 22; i++) assert.equal((await signIn({ email: "often@example.com", password: PASSWORD })).status, 200);
});

test("the address to open after signing in stays on this instance", () => {
  const origin = "https://dough.example";
  const home = `${origin}/dashboard`;
  assert.equal(safeNextUrl("/oauth/authorize?client_id=a&scope=read", origin), `${origin}/oauth/authorize?client_id=a&scope=read`);
  for (const bad of [null, "", "//evil.example", "/\\evil.example/x", "/\t/evil.example", "https://evil.example", "javascript:alert(1)", "http://dough.example/x"]) {
    assert.equal(safeNextUrl(bad, origin), home, JSON.stringify(bad));
  }
  assert.equal(new URL(safeNextUrl("/..//evil.example", origin)).origin, origin);
});

function connectApp(userId: number) {
  const client = registerClient("Phone", ["dough://connect"]);
  const verifier = "v".repeat(50);
  const code = issueCode({ clientId: client.client_id, userId, redirectUri: "dough://connect", scopes: ["read"], codeChallenge: createHash("sha256").update(verifier).digest("base64url") });
  const tokens = exchangeCode({ code, clientId: client.client_id, redirectUri: "dough://connect", codeVerifier: verifier });
  assert.ok("access_token" in tokens);
  return tokens.access_token;
}

test("changing the password signs out browsers and apps", async () => {
  const id = Number(createUser("change@example.com", PASSWORD, "Change"));
  const session = await createSession(id);
  const token = connectApp(id);
  assert.equal(await changePassword(id, "wrong", "another-long-password"), "wrong-password");
  assert.equal(await changePassword(id, PASSWORD, "short"), "weak-password");
  assert.equal(await changePassword(id, PASSWORD, "ä".repeat(40)), "weak-password", "bcrypt ignores what is past 72 bytes");
  assert.equal((await verifySession(session))?.id, id);

  assert.equal(await changePassword(id, PASSWORD, "another-long-password"), "changed");
  assert.equal(await verifySession(session), null);
  assert.equal(authenticateAccessToken(token), null);
  assert.equal((await signIn({ email: "change@example.com", password: PASSWORD })).status, 401);
  assert.equal((await signIn({ email: "change@example.com", password: "another-long-password" })).status, 200);
});

test("signing out everywhere leaves other people signed in", async () => {
  const mine = Number(createUser("everywhere@example.com", PASSWORD, "Mine"));
  const theirs = Number(createUser("partner@example.com", PASSWORD, "Theirs"));
  const [a, b, other] = [await createSession(mine), await createSession(mine), await createSession(theirs)];
  endAllAccess(mine);
  assert.equal(await verifySession(a), null);
  assert.equal(await verifySession(b), null);
  assert.equal((await verifySession(other))?.id, theirs);
});

test("codes match the RFC 6238 test values", () => {
  const secret = base32(Buffer.from("12345678901234567890"));
  assert.equal(totpCode(secret, stepAt(59_000)), "287082");
  assert.equal(totpCode(secret, stepAt(1111111109_000)), "081804");
  assert.equal(matchingStep(secret, "287082", 59_000 + 30_000), 1, "the previous code still works");
  assert.equal(matchingStep(secret, "287082", 59_000 + 120_000), null);
});

test("two-step login asks for a code, takes it once and accepts a recovery code once", async () => {
  const email = "twostep@example.com";
  const id = Number(createUser(email, PASSWORD, "Two"));
  const secret = newTotpSecret();
  assert.equal(await enableTwoStep(id, PASSWORD, secret, "000000x"), "wrong-code");
  assert.equal(twoStepStatus(id).enabled, false);
  const enabled = await enableTwoStep(id, PASSWORD, secret, totpCode(secret, stepAt(Date.now()) - 1));
  assert.ok(typeof enabled === "object");
  assert.equal(twoStepStatus(id).enabled, true);

  const missing = await signIn({ email, password: PASSWORD });
  assert.equal(missing.status, 401);
  assert.equal((await missing.json()).code_required, true);
  assert.equal(missing.headers.get("set-cookie"), null);
  const guessed = await signIn({ email, password: "wrong" });
  assert.equal((await guessed.json()).code_required, undefined, "a wrong password never tells that a code is needed");

  const code = totpCode(secret, stepAt(Date.now()));
  assert.equal((await signIn({ email, password: PASSWORD, code })).status, 200);
  assert.equal((await signIn({ email, password: PASSWORD, code })).status, 401, "a code works once");

  const recovery = enabled.recovery_codes[0];
  assert.equal((await signIn({ email, password: PASSWORD, code: recovery })).status, 200);
  assert.equal((await signIn({ email, password: PASSWORD, code: recovery })).status, 401);
  assert.equal(twoStepStatus(id).recovery_codes_left, enabled.recovery_codes.length - 1);

  assert.equal(await disableTwoStep(id, "wrong"), "wrong-password");
  assert.equal(await disableTwoStep(id, PASSWORD), "disabled");
  assert.equal((await signIn({ email, password: PASSWORD }, "198.51.100.2")).status, 200);
});

async function register(redirect_uris: string[], client_name = "App") {
  const { POST } = await import("@/app/api/oauth/register/route");
  return POST(new Request("http://localhost/api/oauth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "203.0.113.50" },
    body: JSON.stringify({ client_name, redirect_uris }),
  }));
}

test("an app cannot register an endless list or an endless address", async () => {
  assert.equal((await register(Array.from({ length: 21 }, (_, i) => `https://app.example/${i}`))).status, 400);
  assert.equal((await register([`https://app.example/${"a".repeat(3000)}`])).status, 400);
  assert.equal((await register(["https://app.example/cb"])).status, 201);
});

test("apps nobody ever signed in to are removed, the others stay", () => {
  const id = Number(createUser("apps@example.com", PASSWORD, "Apps"));
  const unused = registerClient("Unused", ["https://app.example/cb"]);
  connectApp(id);
  const used = getDb().prepare("SELECT client_id FROM oauth_tokens WHERE user_id = ?").get(id) as { client_id: string };
  const fresh = registerClient("Fresh", ["https://app.example/cb"]);
  getDb().prepare("UPDATE oauth_clients SET created_at = datetime('now', '-31 days') WHERE client_id IN (?, ?)").run(unused.client_id, used.client_id);
  registerClient("Next", ["https://app.example/cb"]);
  assert.equal(getClient(unused.client_id), null);
  assert.ok(getClient(used.client_id));
  assert.ok(getClient(fresh.client_id));
});

test("wrong passwords from strangers do not lock out a browser that has signed in before", async () => {
  const email = "known@example.com";
  createUser(email, PASSWORD, "Known");
  const first = await signIn({ email, password: PASSWORD }, "192.0.2.10");
  const cookies = first.headers.getSetCookie().map((c) => c.split(";")[0]).filter((c) => c.startsWith("dough-device-")).join("; ");
  assert.notEqual(cookies, "", "a sign-in remembers the browser");

  for (let i = 0; i < 24; i++) {
    await signIn({ email, password: "wrong" }, `203.0.113.${i}`);
  }
  assert.equal((await signIn({ email, password: PASSWORD }, "192.0.2.11")).status, 429, "a new browser waits");
  assert.equal((await signIn({ email, password: PASSWORD }, "192.0.2.12", cookies)).status, 200, "the known one gets in");

  const forged = cookies.replace(/.$/, (c) => (c === "0" ? "1" : "0"));
  assert.equal((await signIn({ email, password: PASSWORD }, "192.0.2.13", forged)).status, 429, "a made-up mark is worth nothing");
});

test("a known browser has an attempt limit of its own", async () => {
  const email = "known-limit@example.com";
  createUser(email, PASSWORD, "Known");
  const first = await signIn({ email, password: PASSWORD }, "192.0.2.20");
  const cookies = first.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
  const statuses = [];
  for (let i = 0; i < 7; i++) {
    statuses.push((await signIn({ email, password: "wrong" }, `198.51.100.${50 + i}`, cookies)).status);
  }
  assert.deepEqual(statuses, [401, 401, 401, 401, 401, 429, 429]);
});
