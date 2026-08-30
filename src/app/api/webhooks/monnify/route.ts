import { NextResponse } from "next/server";
import { verifyMonnifySignature } from "@/lib/payments/monnify";
import { markOrderPaid, markOrderFailed } from "@/lib/orders";
import { logError } from "@/lib/logger";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("monnify-signature");

  if (!verifyMonnifySignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  try {
    const payload = JSON.parse(rawBody);
    const reference = payload?.eventData?.paymentReference as string | undefined;
    const status = payload?.eventData?.paymentStatus as string | undefined;

    if (reference) {
      if (payload.eventType === "SUCCESSFUL_TRANSACTION" || status === "PAID") {
        await markOrderPaid(reference, payload);
      } else if (status === "FAILED" || status === "OVERPAID" || status === "PARTIALLY_PAID") {
        await markOrderFailed(reference, payload);
      }
    }
  } catch (error) {
    logError("webhooks/monnify", error);
    // Still acknowledge receipt so Monnify doesn't retry a payload we can't process.
  }

  return NextResponse.json({ received: true });
}
