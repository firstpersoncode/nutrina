import { z } from "zod";

export const deliveryCreateSchema = z.object({
  orderCode: z.string().min(1, "order code required"),
  // Address is derived from the order customer's primary address, not supplied.
  // Admin picks only the delivery DATE (YYYY-MM-DD); the time-of-day is derived
  // from the order's deliveryTime to build the scheduled moment.
  deliveryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "delivery date required"),
});
