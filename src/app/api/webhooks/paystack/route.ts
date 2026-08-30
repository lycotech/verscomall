import { NextResponse } from "next/server";
import { verifyPaystackSignature } from "@/lib/payments/paystack";
import { markOrderPaid, markOrderFailed } from "@/lib/orders";
import { logError } from "@/lib/logger";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");

  if (!verifyPaystackSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  try {
    const payload = JSON.parse(rawBody);
    const reference = payload?.data?.reference as string | undefined;

    if (reference) {
      if (payload.event === "charge.success") {
        await markOrderPaid(reference, payload);
      } else if (payload.event === "charge.failed") {
        await markOrderFailed(reference, payload);
      }
    }
  } catch (error) {
    logError("webhooks/paystack", error);
    // Still acknowledge receipt so Paystack doesn't retry a payload we can't process.
  }

  return NextResponse.json({ received: true });
}
