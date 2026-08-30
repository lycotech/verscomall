import { describe, it, expect } from "vitest";
import { slugify } from "./slug";

describe("slugify", () => {
  it("lowercases and hyphenates", () => {
    expect(slugify("Blue T-Shirt")).toBe("blue-t-shirt");
  });

  it("strips non-alphanumeric characters", () => {
    expect(slugify("Men's Office Desk (Oak)")).toBe("men-s-office-desk-oak");
  });

  it("collapses repeated separators and trims edges", () => {
    expect(slugify("  --Hello   World--  ")).toBe("hello-world");
  });
});
