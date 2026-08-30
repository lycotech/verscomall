import { describe, it, expect } from "vitest";
import { formatKobo, nairaToKobo, koboToNaira } from "./currency";

describe("currency", () => {
  it("formats kobo as Naira", () => {
    expect(formatKobo(500000)).toBe("₦5,000.00");
    expect(formatKobo(0)).toBe("₦0.00");
    expect(formatKobo(50)).toBe("₦0.50");
  });

  it("converts Naira to kobo", () => {
    expect(nairaToKobo(5000)).toBe(500000);
    expect(nairaToKobo(19.99)).toBe(1999);
  });

  it("converts kobo to Naira", () => {
    expect(koboToNaira(500000)).toBe(5000);
    expect(koboToNaira(1999)).toBe(19.99);
  });

  it("round-trips without drift", () => {
    expect(koboToNaira(nairaToKobo(1234.56))).toBe(1234.56);
  });
});
