import { z } from "zod";

export const checkoutInputSchema = z.object({
  customerName: z.string().min(2).max(150),
  email: z.string().email(),
  phone: z.string().min(7).max(30),
  shippingAddress: z.string().min(5).max(500),
  provider: z.enum(["PAYSTACK", "MONNIFY"]),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().positive(),
      })
    )
    .min(1),
});

export type CheckoutInput = z.infer<typeof checkoutInputSchema>;
