import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { exportResponse } from "@/lib/account";
import { confirmPassword } from "@/lib/password";
import { passwordRefusal } from "@/lib/password-refusal";

// POST /api/account/export { password } - the household's data as a SQLite file. It carries the saved
// bank and AI keys, so an open browser alone is not enough to take it.
export async function POST(request: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  const { password } = (await request.json().catch(() => ({}))) as { password?: string };
  const refusal = await confirmPassword(user.id, String(password ?? ""));
  return refusal ? passwordRefusal(refusal) : exportResponse("with-credentials");
}
