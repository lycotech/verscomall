import { describe, it, expect } from "vitest";
import { checkoutInputSchema } from "./checkout";

const base = {
  customerName: "Test Buyer",
  email: "buyer@example.com",
  phone: "08099999999",
  shippingAddress: "1 Test Street, Lagos",
  provider: "PAYSTACK" as const,
  items: [{ productId: "abc123", quantity: 1 }],
};

describe("checkoutInputSchema", () => {
  it("accepts a valid checkout payload", () => {
    expect(checkoutInputSchema.safeParse(base).success).toBe(true);
  });

  it("rejects an empty cart", () => {
    expect(checkoutInputSchema.safeParse({ ...base, items: [] }).success).toBe(false);
  });

  it("rejects an unknown payment provider", () => {
    expect(checkoutInputSchema.safeParse({ ...base, provider: "STRIPE" }).success).toBe(false);
  });

  it("rejects a non-positive quantity", () => {
    const result = checkoutInputSchema.safeParse({
      ...base,
      items: [{ productId: "abc123", quantity: 0 }],
    });
    expect(result.success).toBe(false);
  });
});
