/** Simple heuristic price estimation (INR per sqft) — illustrative, not financial advice. */
export function estimatePrice(params: {
  city: string;
  areaSqft: number;
  bedrooms: number;
  listingType: "sale" | "rent";
}): { estimatedTotal: number; estimatedPerSqft: number; note: string } {
  const cityMultipliers: Record<string, number> = {
    mumbai: 2.8,
    delhi: 2.2,
    bangalore: 2.0,
    pune: 1.4,
    hyderabad: 1.5,
    chennai: 1.3,
    kolkata: 1.1,
    default: 1.0,
  };
  const key = params.city.toLowerCase().replace(/\s+/g, "");
  const mult = cityMultipliers[key] ?? cityMultipliers.default;
  const basePerSqft = 4500 * mult;
  const bhkBoost = 1 + params.bedrooms * 0.04;
  let perSqft = basePerSqft * bhkBoost;
  if (params.listingType === "rent") {
    perSqft = perSqft * 0.004;
  }
  const total = Math.round(perSqft * params.areaSqft);
  return {
    estimatedPerSqft: Math.round(perSqft),
    estimatedTotal: total,
    note:
      "This is a rough mock estimate for demo purposes only — not a valuation or financial advice.",
  };
}
