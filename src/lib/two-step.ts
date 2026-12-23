import { createHash, randomBytes } from "crypto";
import { getDb } from "./db";
import { confirmPassword, type PasswordRefusal } from "./password";
import { openSecret, sealSecret } from "./secrets";
import { base32, isTotpSecret, matchingStep } from "./totp";

const RECOVERY_CODES = 8;
const RECOVERY_BYTES = 10;

interface TwoStepRow {
  totp_secret: string | null;
  totp_last_step: number;
  recovery_codes: string | null;
}

function rowFor(userId: number): TwoStepRow | undefined {
  return getDb().prepare("SELECT totp_secret, totp_last_step, recovery_codes FROM users WHERE id = ?").get(userId) as TwoStepRow | undefined;
}

const hashRecovery = (code: string) => createHash("sha256").update(code.toUpperCase().replace(/[^A-Z2-7]/g, "")).digest("hex");

export function twoStepStatus(userId: number): { enabled: boolean; recovery_codes_left: number } {
  const row = rowFor(userId);
  return { enabled: !!row?.totp_secret, recovery_codes_left: JSON.parse(row?.recovery_codes || "[]").length };
}

// Turns two-step login on once the person proves their app makes the right codes. The recovery
// codes are shown this one time; only their hashes are kept.
export async function enableTwoStep(
  userId: number, password: string, secret: string, code: string
): Promise<PasswordRefusal | "wrong-code" | { recovery_codes: string[] }> {
  const refusal = await confirmPassword(userId, password);
  if (refusal) {
    return refusal;
  }
  const step = isTotpSecret(secret) ? matchingStep(secret, code, Date.now()) : null;
  if (step === null) {
    console.warn("[two-step] Wrong code while turning on two-step login for user", userId);
    return "wrong-code";
  }

  const codes = Array.from({ length: RECOVERY_CODES }, () => base32(randomBytes(RECOVERY_BYTES)).match(/.{4}/g)!.join("-"));
  getDb()
    .prepare("UPDATE users SET totp_secret = ?, totp_last_step = ?, recovery_codes = ? WHERE id = ?")
    .run(sealSecret(secret), step, JSON.stringify(codes.map(hashRecovery)), userId);
  console.info("[two-step] Turned on for user", userId);
  return { recovery_codes: codes };
}

export async function disableTwoStep(userId: number, password: string): Promise<PasswordRefusal | "disabled"> {
  const refusal = await confirmPassword(userId, password);
  if (refusal) {
    return refusal;
  }
  getDb().prepare("UPDATE users SET totp_secret = NULL, totp_last_step = 0, recovery_codes = NULL WHERE id = ?").run(userId);
  console.info("[two-step] Turned off for user", userId);
  return "disabled";
}

// The second step of signing in. A code or recovery code is spent as it is accepted.
export function passesSecondStep(userId: number, code: string): boolean {
  const row = rowFor(userId);
  if (!row?.totp_secret) {
    return true;
  }
  const db = getDb();
  const step = matchingStep(openSecret(row.totp_secret), code.replace(/\s/g, ""), Date.now());
  if (step !== null) {
    return db.prepare("UPDATE users SET totp_last_step = ? WHERE id = ? AND totp_last_step < ?").run(step, userId, step).changes === 1;
  }

  const left: string[] = JSON.parse(row.recovery_codes || "[]");
  const hash = hashRecovery(code);
  if (!left.includes(hash)) {
    return false;
  }
  db.prepare("UPDATE users SET recovery_codes = ? WHERE id = ?").run(JSON.stringify(left.filter((h) => h !== hash)), userId);
  console.info("[two-step] User", userId, "signed in with a recovery code,", left.length - 1, "left");
  return true;
}
