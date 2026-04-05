import { estimatePrice } from "./priceEstimate";

describe("estimatePrice", () => {
  it("returns higher totals for larger cities (sale)", () => {
    const mumbai = estimatePrice({
      city: "mumbai",
      areaSqft: 1000,
      bedrooms: 2,
      listingType: "sale",
    });
    const kolkata = estimatePrice({
      city: "kolkata",
      areaSqft: 1000,
      bedrooms: 2,
      listingType: "sale",
    });
    expect(mumbai.estimatedTotal).toBeGreaterThan(kolkata.estimatedTotal);
  });

  it("rent is lower than sale magnitude", () => {
    const sale = estimatePrice({
      city: "pune",
      areaSqft: 800,
      bedrooms: 2,
      listingType: "sale",
    });
    const rent = estimatePrice({
      city: "pune",
      areaSqft: 800,
      bedrooms: 2,
      listingType: "rent",
    });
    expect(rent.estimatedTotal).toBeLessThan(sale.estimatedTotal);
  });
});
