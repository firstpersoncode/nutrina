import { z } from "zod";

export const deliveryCreateSchema = z.object({
  orderCode: z.string().min(1, "order code required"),
  deliveryAddress: z.string().min(1, "delivery address required"),
  lat: z.number().optional(),
  lng: z.number().optional(),
  scheduledAt: z.coerce.date(),
});
