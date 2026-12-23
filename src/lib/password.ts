import bcrypt from "bcryptjs";
import { getDb, currentHousehold } from "./db";
import { createLimiter } from "./rate-limit";
import { revokeAllGrants } from "./oauth";

export type PasswordRefusal = "wrong-password" | "too-many-attempts";

const MIN_LENGTH = 10;
// bcrypt ignores everything after this many bytes.
const MAX_BYTES = 72;
const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;
const attempts = createLimiter(MAX_FAILURES, WINDOW_MS);

// Asks a signed-in person for their password again. Returns why not, or null when it is right.
export async function confirmPassword(userId: number, password: string): Promise<PasswordRefusal | null> {
  const key = `${currentHousehold()?.id ?? ""}|${userId}`;
  if (!attempts.take(key)) {
    console.warn("[password] Throttled password check for user", userId);
    return "too-many-attempts";
  }
  const row = getDb().prepare("SELECT password_hash FROM users WHERE id = ?").get(userId) as { password_hash: string } | undefined;
  if (!row || !(await bcrypt.compare(password, row.password_hash))) {
    console.warn("[password] Wrong password from user", userId);
    return "wrong-password";
  }
  attempts.undo(key);
  return null;
}

// Ends every browser session and connected app of one person. API keys stay: they are made and
// removed one by one in Settings.
export function endAllAccess(userId: number): void {
  getDb().prepare("UPDATE users SET session_version = session_version + 1 WHERE id = ?").run(userId);
  revokeAllGrants(userId);
  console.info("[password] Signed user", userId, "out everywhere");
}

export async function changePassword(
  userId: number, current: string, next: string
): Promise<PasswordRefusal | "weak-password" | "changed"> {
  if (next.length < MIN_LENGTH || Buffer.byteLength(next) > MAX_BYTES) {
    return "weak-password";
  }
  const refusal = await confirmPassword(userId, current);
  if (refusal) {
    return refusal;
  }
  const hash = await bcrypt.hash(next, 10);
  getDb().prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(hash, userId);
  endAllAccess(userId);
  console.info("[password] Changed for user", userId);
  return "changed";
}
