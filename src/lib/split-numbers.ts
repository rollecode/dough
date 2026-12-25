const NUMBER = /([+−-]?\d+(?:[ \u00a0.,]\d+)*(?:[ \u00a0]?[€%])?)/;

// Splits a sentence so that every odd part is a number, with its sign and unit.
export function splitNumbers(text: string): string[] {
  return text.split(NUMBER);
}
