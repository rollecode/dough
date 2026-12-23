// ponytail: process-local sliding window; one Node process serves Dough, so a shared store is not needed yet.
const PRUNE_AT = 1000;

export function clientIp(request: Request): string {
  return (
    request.headers.get("cf-connecting-ip") ||
    (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
    "unknown"
  );
}

export function createLimiter(max: number, windowMs: number) {
  const hits = new Map<string, number[]>();

  const recent = (key: string) => (hits.get(key) || []).filter((t) => Date.now() - t < windowMs);

  return {
    // Counts an attempt before it is made, so simultaneous ones cannot all slip through. False when
    // there are none left.
    take(key: string): boolean {
      const list = recent(key);
      if (list.length >= max) {
        return false;
      }
      hits.set(key, [...list, Date.now()]);
      if (hits.size > PRUNE_AT) {
        for (const k of hits.keys()) {
          if (recent(k).length === 0) {
            hits.delete(k);
          }
        }
      }
      return true;
    },
    // Gives back an attempt that turned out right.
    undo(key: string): void {
      hits.set(key, recent(key).slice(0, -1));
    },
    reset(key: string): void {
      hits.delete(key);
    },
  };
}
