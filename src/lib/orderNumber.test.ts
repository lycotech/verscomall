import { describe, it, expect } from "vitest";
import { generateOrderNumber } from "./orderNumber";

describe("generateOrderNumber", () => {
  it("matches the VC-YYYYMMDD-XXXXXX format", () => {
    expect(generateOrderNumber()).toMatch(/^VC-\d{8}-[0-9A-F]{6}$/);
  });

  it("generates unique values across calls", () => {
    const numbers = new Set(Array.from({ length: 50 }, () => generateOrderNumber()));
    expect(numbers.size).toBe(50);
  });
});
