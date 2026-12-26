// An amount as a person types it: "1 234,50", "-12", "5 €". Undefined when it is not one number, so
// a typing mistake is never saved as 0.
export function parseAmount(text: string): number | undefined {
  const plain = text.replace(/[\s€]/g, "").replace("−", "-").replace(",", ".");
  return /^-?(\d+\.?\d*|\.\d+)$/.test(plain) ? Number(plain) : undefined;
}
