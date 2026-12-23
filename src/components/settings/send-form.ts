export interface FormResult {
  error: string;
  data: Record<string, unknown>;
}

const MESSAGES: Record<number, { en: string; fi: string }> = {
  400: { en: "Check the code or the new password", fi: "Tarkista koodi tai uusi salasana" },
  403: { en: "Wrong password", fi: "Väärä salasana" },
  429: { en: "Too many attempts, try again later", fi: "Liian monta yritystä, kokeile myöhemmin uudelleen" },
};
const FAILED = { en: "Something went wrong, try again", fi: "Jokin meni pieleen, yritä uudelleen" };

export function formError(status: number, fi: boolean): string {
  return (MESSAGES[status] ?? FAILED)[fi ? "fi" : "en"];
}

// Sends one of the account forms and gives back what to show under it, empty when it went through.
export async function sendForm(method: string, url: string, body: Record<string, string>, fi: boolean): Promise<FormResult> {
  try {
    const response = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!response.ok) return { error: formError(response.status, fi), data: {} };
    return { error: "", data: await response.json() };
  } catch (err) {
    console.warn("[settings] Could not send the form:", err);
    return { error: FAILED[fi ? "fi" : "en"], data: {} };
  }
}
