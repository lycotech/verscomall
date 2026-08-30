import { describe, it, expect } from "vitest";
import { quoteRequestInputSchema, quoteStatusUpdateSchema } from "./quote";

describe("quoteRequestInputSchema", () => {
  const base = {
    productId: "abc123",
    name: "Jane Doe",
    email: "jane@example.com",
    phone: "08012345678",
  };

  it("accepts a minimal valid request", () => {
    expect(quoteRequestInputSchema.safeParse(base).success).toBe(true);
  });

  it("accepts optional quantity and message", () => {
    const result = quoteRequestInputSchema.safeParse({ ...base, quantity: 3, message: "ASAP please" });
    expect(result.success).toBe(true);
  });

  it("rejects an invalid email", () => {
    expect(quoteRequestInputSchema.safeParse({ ...base, email: "not-an-email" }).success).toBe(false);
  });

  it("rejects a missing name", () => {
    expect(quoteRequestInputSchema.safeParse({ ...base, name: "" }).success).toBe(false);
  });
});

describe("quoteStatusUpdateSchema", () => {
  it("accepts known statuses", () => {
    expect(quoteStatusUpdateSchema.safeParse({ status: "CONTACTED" }).success).toBe(true);
  });

  it("rejects unknown statuses", () => {
    expect(quoteStatusUpdateSchema.safeParse({ status: "ARCHIVED" }).success).toBe(false);
  });
});
