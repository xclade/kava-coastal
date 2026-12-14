import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats a major-unit currency amount (e.g. `228` -> "$228.00").
 * IMPORTANT: Xclade Storefront GraphQL returns prices in major units (not cents),
 * so never divide `amount` by 100 before passing to `formatMoney`.
 */
export function formatMoney(
  amount: number,
  currency: "USD" | "EUR" | "GBP" | "CAD" | string = "USD"
): string {
  const code = (currency || "USD").toUpperCase();
  const rates: Record<string, { rate: number; locale: string }> = {
    USD: { rate: 1, locale: "en-US" },
    EUR: { rate: 0.92, locale: "de-DE" },
    GBP: { rate: 0.79, locale: "en-GB" },
    CAD: { rate: 1.36, locale: "en-CA" },
  };
  const cfg = rates[code] ?? { rate: 1, locale: "en-US" };
  try {
    return new Intl.NumberFormat(cfg.locale, {
      style: "currency",
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount * cfg.rate);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
}

export function calculateDiscountPercent(
  price: number,
  compareAtPrice?: number
): number | null {
  if (!compareAtPrice || compareAtPrice <= price) return null;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}
