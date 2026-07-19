import { describe, expect, it } from "vitest";
import { applyDiscount } from "@/app/(customer-facing)/lib/order-pricing";

describe("applyDiscount", () => {
  it("no promo → unchanged", () => {
    expect(applyDiscount(100000)).toBe(100000);
  });
  it("percent + amount, clamped at 0", () => {
    expect(applyDiscount(100000, { discountPercent: 10, discountAmount: 5000 })).toBe(85000);
    expect(applyDiscount(50000, { discountAmount: 60000 })).toBe(0);
  });
});
