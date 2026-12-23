import { NextResponse } from "next/server";
import { login, COOKIE_NAME, SESSION_COOKIE } from "@/lib/auth";
import { createLimiter, clientIp } from "@/lib/rate-limit";

const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;
const failures = createLimiter(MAX_FAILURES, WINDOW_MS);
// Per account whatever the address, since the address comes from headers a client can make up.
const MAX_ACCOUNT_FAILURES = 20;
const ACCOUNT_WINDOW_MS = 60 * 60 * 1000;
const accountFailures = createLimiter(MAX_ACCOUNT_FAILURES, ACCOUNT_WINDOW_MS);

export async function POST(request: Request) {
  try {
    const { email, password, code } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password required" }, { status: 400 });
    }

    const account = String(email).toLowerCase();
    const key = `${clientIp(request)}|${account}`;
    if (!failures.take(key) || !accountFailures.take(account)) {
      console.warn("[api/auth/login] Throttled login attempt for", email);
      return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
    }

    const result = await login(email, password, String(code ?? "").trim());
    if (!result) {
      return NextResponse.json({ error: code ? "Invalid email, password or code" : "Invalid email or password" }, { status: 401 });
    }
    accountFailures.undo(account);
    if (result === "code-required") {
      failures.undo(key);
      return NextResponse.json({ error: "Enter the code from your authenticator app", code_required: true }, { status: 401 });
    }
    failures.reset(key);

    const response = NextResponse.json({ user: result.user });
    response.cookies.set(COOKIE_NAME, result.token, SESSION_COOKIE);

    return response;
  } catch (error) {
    console.error("[api/auth/login] Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
