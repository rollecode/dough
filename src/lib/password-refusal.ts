import { NextResponse } from "next/server";
import type { PasswordRefusal } from "./password";

// The answer when a password check turns someone away, the same for every form that asks for it.
export function passwordRefusal(reason: PasswordRefusal): NextResponse {
  return reason === "wrong-password"
    ? NextResponse.json({ error: "Wrong password" }, { status: 403 })
    : NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
}
