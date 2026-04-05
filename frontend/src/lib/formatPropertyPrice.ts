import type { Property } from "@/types";

/** Formats INR price for display (sale uses L/Cr only when large enough to avoid "0.00 L" for small inputs). */
export function formatPropertyPrice(p: Property): string {
  const n = Number(p.price);
  if (!Number.isFinite(n) || n <= 0) {
    return "—";
  }

  if (p.listingType === "rent") {
    return `₹${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k / mo`;
  }

  if (n >= 1_00_00_000) {
    return `₹${(n / 1_00_00_000).toFixed(2)} Cr`;
  }
  if (n >= 1_00_000) {
    return `₹${(n / 1_00_000).toFixed(2)} L`;
  }
  if (n >= 1_000) {
    return `₹${(n / 1_000).toFixed(1)}k`;
  }
  return `₹${n.toLocaleString("en-IN")}`;
}
