import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { enableTwoStep, disableTwoStep, twoStepStatus } from "@/lib/two-step";
import { newTotpSecret } from "@/lib/totp";
import { passwordRefusal } from "@/lib/password-refusal";

// GET /api/account/two-step - whether two-step login is on, with a new key to set it up when it is
// not. The key is saved only once a code made from it comes back.
export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  const status = twoStepStatus(user.id);
  if (status.enabled) return NextResponse.json(status);
  const secret = newTotpSecret();
  const uri = `otpauth://totp/${encodeURIComponent(`Dough:${user.email}`)}?secret=${secret}&issuer=Dough`;
  return NextResponse.json({ ...status, secret, uri });
}

// POST /api/account/two-step { password, secret, code } - turns it on and answers with the recovery
// codes, shown this once.
export async function POST(request: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as { password?: string; secret?: string; code?: string };
  const outcome = await enableTwoStep(user.id, String(body.password ?? ""), String(body.secret ?? ""), String(body.code ?? "").replace(/\s/g, ""));
  if (outcome === "wrong-code") return NextResponse.json({ error: "Wrong code" }, { status: 400 });
  if (typeof outcome === "string") return passwordRefusal(outcome);
  return NextResponse.json(outcome);
}

// DELETE /api/account/two-step { password } - turns it off.
export async function DELETE(request: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  const { password } = (await request.json().catch(() => ({}))) as { password?: string };
  const outcome = await disableTwoStep(user.id, String(password ?? ""));
  return outcome === "disabled" ? NextResponse.json({ enabled: false }) : passwordRefusal(outcome);
}
