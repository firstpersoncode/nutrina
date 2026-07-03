import { sameUtcDay } from "@/app/(operational-dashboard)/lib/date";

export interface DeliveryLike {
  status: string;
  scheduledAt: Date | string | null;
}

/**
 * A delivery may be created only if the order has no active or finished
 * delivery on the same calendar day (once-a-day rule). Cancelled deliveries
 * do not count.
 */
export function canCreateDeliveryOnDay(
  existing: DeliveryLike[],
  scheduledAt: Date,
): boolean {
  return !existing.some(
    (d) =>
      d.status !== "cancelled" &&
      d.scheduledAt != null &&
      sameUtcDay(new Date(d.scheduledAt), scheduledAt),
  );
}
