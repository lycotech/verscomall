import { z } from "zod";

export const productInputSchema = z
  .object({
    name: z.string().min(2).max(200),
    slug: z
      .string()
      .min(2)
      .max(200)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase, alphanumeric, hyphen-separated"),
    description: z.string().min(1),
    priceNaira: z.number().nonnegative().nullable(),
    stock: z.number().int().nonnegative(),
    status: z.enum(["DRAFT", "ACTIVE"]),
    paymentEnabled: z.boolean(),
    categoryId: z.string().nullable(),
    imageUrls: z.array(z.string().url()).default([]),
  })
  .refine((data) => !(data.paymentEnabled && data.status === "ACTIVE" && data.priceNaira == null), {
    message: "Price is required to publish a product with payment enabled",
    path: ["priceNaira"],
  });

export type ProductInput = z.infer<typeof productInputSchema>;

export const categoryInputSchema = z.object({
  name: z.string().min(1).max(100),
  slug: z
    .string()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase, alphanumeric, hyphen-separated"),
});

export type CategoryInput = z.infer<typeof categoryInputSchema>;
