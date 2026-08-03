import { describe, expect, it } from "vitest";
import { canCreateDeliveryOnDay } from "../delivery-rules";

const day = "2026-07-03T08:00:00Z";

describe("canCreateDeliveryOnDay", () => {
  it("allows when no deliveries exist", () => {
    expect(canCreateDeliveryOnDay([], new Date(day))).toBe(true);
  });

  it("blocks when a non-cancelled delivery exists same day", () => {
    expect(
      canCreateDeliveryOnDay(
        [{ status: "prepared", scheduledAt: "2026-07-03T20:00:00Z" }],
        new Date(day),
      ),
    ).toBe(false);
  });

  it("allows when the same-day delivery is cancelled", () => {
    expect(
      canCreateDeliveryOnDay(
        [{ status: "cancelled", scheduledAt: "2026-07-03T20:00:00Z" }],
        new Date(day),
      ),
    ).toBe(true);
  });

  it("allows when existing delivery is a different day", () => {
    expect(
      canCreateDeliveryOnDay(
        [{ status: "finished", scheduledAt: "2026-07-02T20:00:00Z" }],
        new Date(day),
      ),
    ).toBe(true);
  });
});
