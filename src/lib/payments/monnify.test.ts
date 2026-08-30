import crypto from "node:crypto";
import { describe, it, expect } from "vitest";
import { verifyMonnifySignature } from "./monnify";

describe("verifyMonnifySignature", () => {
  const secret = process.env.MONNIFY_SECRET_KEY!;
  const body = JSON.stringify({ eventType: "SUCCESSFUL_TRANSACTION", eventData: { paymentReference: "VC-TEST" } });

  it("accepts a signature computed with the correct secret", () => {
    const signature = crypto.createHmac("sha512", secret).update(body).digest("hex");
    expect(verifyMonnifySignature(body, signature)).toBe(true);
  });

  it("rejects a signature computed with the wrong secret", () => {
    const signature = crypto.createHmac("sha512", "wrong-secret").update(body).digest("hex");
    expect(verifyMonnifySignature(body, signature)).toBe(false);
  });

  it("rejects a missing signature", () => {
    expect(verifyMonnifySignature(body, null)).toBe(false);
  });
});
