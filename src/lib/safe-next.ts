const HOME = "/dashboard";

// Where to go after signing in, always on this instance. Browsers read "/\host" and "/<tab>/host" as
// another site, so the address is resolved the way they do it and its origin compared.
export function safeNextUrl(next: string | null, origin: string): string {
  const home = new URL(HOME, origin).href;
  if (!next) {
    return home;
  }
  try {
    const url = new URL(next, origin);
    return url.origin === origin ? url.href : home;
  } catch {
    return home;
  }
}
