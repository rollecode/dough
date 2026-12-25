import { splitNumbers } from "@/lib/split-numbers";

// A sentence with its numbers in semibold.
export function NumberText({ children }: { children: string }) {
  return splitNumbers(children).map((part, i) => (i % 2 ? <strong key={i} className="text-number">{part}</strong> : part));
}
