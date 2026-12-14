import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(
  price: number | null,
  unit?: string,
  lang: "en" | "ml" = "en",
): string {
  if (price === null) {
    return lang === "ml" ? "വില അറിയാൻ ചോദിക്കൂ" : "Ask price";
  }
  const formatted = `₹${price}`;
  if (!unit) return formatted;
  const unitText =
    lang === "ml"
      ? unit === "pair"
        ? "ജോഡിക്ക്"
        : unit === "piece"
          ? "ഒന്നിന്"
          : unit === "trio"
            ? "ട്രിയോക്ക്"
            : unit
      : `/${unit}`;
  return `${formatted} ${unitText}`;
}
