import { NextResponse } from "next/server";
import { getSession, createSession, COOKIE_NAME, SESSION_COOKIE } from "@/lib/auth";
import { changePassword } from "@/lib/password";
import { passwordRefusal } from "@/lib/password-refusal";

// POST /api/account/password { current, password } - changes the password and signs out every other
// browser and app. This browser gets a new session.
export async function POST(request: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as { current?: string; password?: string };
  const outcome = await changePassword(user.id, String(body.current ?? ""), String(body.password ?? ""));
  if (outcome === "weak-password") {
    return NextResponse.json({ error: "The new password needs 10 to 72 characters" }, { status: 400 });
  }
  if (outcome !== "changed") return passwordRefusal(outcome);
  const response = NextResponse.json({ changed: true });
  response.cookies.set(COOKIE_NAME, await createSession(user.id), SESSION_COOKIE);
  return response;
}
