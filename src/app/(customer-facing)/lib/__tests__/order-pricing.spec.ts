import { describe, expect, it } from "vitest";
import {
  durationToDays,
  applyDiscount,
  computeOrderTotal,
} from "@/app/(customer-facing)/lib/order-pricing";

describe("durationToDays", () => {
  it("maps fixed durations", () => {
    expect(durationToDays("week")).toBe(7);
    expect(durationToDays("2weeks")).toBe(14);
    expect(durationToDays("month")).toBe(30);
    expect(durationToDays("year")).toBe(365);
  });
  it("multiplies months by n", () => {
    expect(durationToDays("months", 3)).toBe(90);
    expect(durationToDays("months", 0)).toBe(30);
  });
});

describe("applyDiscount", () => {
  it("no promo → unchanged", () => {
    expect(applyDiscount(100000)).toBe(100000);
  });
  it("percent + amount, clamped at 0", () => {
    expect(applyDiscount(100000, { discountPercent: 10, discountAmount: 5000 })).toBe(85000);
    expect(applyDiscount(50000, { discountAmount: 60000 })).toBe(0);
  });
});

describe("computeOrderTotal", () => {
  it("sums items + fees minus discount", () => {
    const { subtotal, total } = computeOrderTotal([55000, 75000], 10000, { discountPercent: 10 });
    expect(subtotal).toBe(130000);
    expect(total).toBe(117000 + 10000);
  });
});
