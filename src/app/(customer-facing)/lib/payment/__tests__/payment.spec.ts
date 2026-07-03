import { describe, expect, it } from "vitest";
import { mapPaymentStatus } from "@/app/(customer-facing)/lib/payment";

describe("mapPaymentStatus", () => {
  it("maps settlement/capture to paid", () => {
    expect(mapPaymentStatus("settlement")).toBe("paid");
    expect(mapPaymentStatus("capture")).toBe("paid");
  });
  it("maps terminal failures to expired", () => {
    for (const s of ["expire", "cancel", "deny", "failure"] as const) {
      expect(mapPaymentStatus(s)).toBe("expired");
    }
  });
  it("maps pending to pending", () => {
    expect(mapPaymentStatus("pending")).toBe("pending");
  });
});
