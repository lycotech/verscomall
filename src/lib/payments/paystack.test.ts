import crypto from "node:crypto";
import { describe, it, expect } from "vitest";
import { verifyPaystackSignature } from "./paystack";

describe("verifyPaystackSignature", () => {
  const secret = process.env.PAYSTACK_SECRET_KEY!;
  const body = JSON.stringify({ event: "charge.success", data: { reference: "VC-TEST" } });

  it("accepts a signature computed with the correct secret", () => {
    const signature = crypto.createHmac("sha512", secret).update(body).digest("hex");
    expect(verifyPaystackSignature(body, signature)).toBe(true);
  });

  it("rejects a signature computed with the wrong secret", () => {
    const signature = crypto.createHmac("sha512", "wrong-secret").update(body).digest("hex");
    expect(verifyPaystackSignature(body, signature)).toBe(false);
  });

  it("rejects a tampered body", () => {
    const signature = crypto.createHmac("sha512", secret).update(body).digest("hex");
    const tamperedBody = body.replace("VC-TEST", "VC-EVIL");
    expect(verifyPaystackSignature(tamperedBody, signature)).toBe(false);
  });

  it("rejects a missing signature", () => {
    expect(verifyPaystackSignature(body, null)).toBe(false);
  });
});
