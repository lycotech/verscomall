import { z } from "zod";

export const quoteRequestInputSchema = z.object({
  productId: z.string().min(1),
  name: z.string().min(2).max(150),
  email: z.string().email(),
  phone: z.string().min(7).max(30),
  quantity: z.number().int().positive().nullable().optional(),
  message: z.string().max(2000).nullable().optional(),
});

export type QuoteRequestInput = z.infer<typeof quoteRequestInputSchema>;

export const quoteStatusUpdateSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "CLOSED"]),
});
