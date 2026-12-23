import { NextResponse } from "next/server";
import { getSession, COOKIE_NAME, SESSION_COOKIE } from "@/lib/auth";
import { endAllAccess } from "@/lib/password";

// POST /api/account/sign-out-everywhere - ends every browser session and connected app of the
// signed-in person, this one included.
export async function POST() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  endAllAccess(user.id);
  const response = NextResponse.json({ signed_out: true });
  response.cookies.set(COOKIE_NAME, "", { ...SESSION_COOKIE, maxAge: 0 });
  return response;
}
