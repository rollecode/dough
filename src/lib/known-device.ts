import { createHash, createHmac, randomBytes, timingSafeEqual } from "crypto";
import { SESSION_COOKIE } from "./auth";

// A mark left in a browser that has signed in to an account. Guesses made elsewhere do not count
// against it. It is no login: the password and the code are still asked for.
export const DEVICE_COOKIE = { ...SESSION_COOKIE, maxAge: 60 * 60 * 24 * 365 } as const;

const sign = (id: string, account: string) =>
  createHmac("sha256", `${process.env.SESSION_SECRET}:known-device`).update(`${id}|${account}`).digest("hex");

export function deviceCookieName(account: string): string {
  return `dough-device-${createHash("sha256").update(account).digest("hex").slice(0, 12)}`;
}

export function newDeviceMark(account: string): string {
  const id = randomBytes(16).toString("hex");
  return `${id}.${sign(id, account)}`;
}

// The id of the browser when it carries a real mark for this account, else null.
export function knownDevice(request: Request, account: string): string | null {
  const cookies = request.headers.get("cookie") ?? "";
  const mark = new RegExp(`(?:^|;\\s*)${deviceCookieName(account)}=([0-9a-f]{32})\\.([0-9a-f]{64})(?:;|$)`).exec(cookies);
  if (!mark) {
    return null;
  }
  const real = timingSafeEqual(Buffer.from(mark[2]), Buffer.from(sign(mark[1], account)));
  if (!real) {
    console.warn("[known-device] Refused a made-up browser mark");
  }
  return real ? mark[1] : null;
}
