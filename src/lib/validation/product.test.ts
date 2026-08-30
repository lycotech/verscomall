import { describe, it, expect } from "vitest";
import { productInputSchema, categoryInputSchema } from "./product";

const base = {
  name: "Blue T-Shirt",
  slug: "blue-t-shirt",
  description: "A nice blue t-shirt.",
  priceNaira: 5000,
  stock: 10,
  status: "ACTIVE" as const,
  paymentEnabled: true,
  categoryId: null,
  imageUrls: [],
};

describe("productInputSchema", () => {
  it("accepts a valid payment-enabled active product", () => {
    expect(productInputSchema.safeParse(base).success).toBe(true);
  });

  it("rejects publishing a payment-enabled product with no price", () => {
    const result = productInputSchema.safeParse({ ...base, priceNaira: null });
    expect(result.success).toBe(false);
  });

  it("allows a payment-disabled product with no price", () => {
    const result = productInputSchema.safeParse({ ...base, paymentEnabled: false, priceNaira: null });
    expect(result.success).toBe(true);
  });

  it("allows a draft payment-enabled product with no price yet", () => {
    const result = productInputSchema.safeParse({ ...base, status: "DRAFT", priceNaira: null });
    expect(result.success).toBe(true);
  });

  it("rejects an uppercase or spaced slug", () => {
    expect(productInputSchema.safeParse({ ...base, slug: "Blue Shirt" }).success).toBe(false);
  });
});

describe("categoryInputSchema", () => {
  it("accepts a valid category", () => {
    expect(categoryInputSchema.safeParse({ name: "Apparel", slug: "apparel" }).success).toBe(true);
  });

  it("rejects an invalid slug", () => {
    expect(categoryInputSchema.safeParse({ name: "Apparel", slug: "Apparel!" }).success).toBe(false);
  });
});
