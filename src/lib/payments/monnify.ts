import crypto from "node:crypto";
import { env } from "@/lib/env";

interface InitializeArgs {
  amountNaira: number;
  customerName: string;
  customerEmail: string;
  paymentReference: string;
  paymentDescription: string;
  redirectUrl: string;
}

interface InitializeResult {
  checkoutUrl: string;
  transactionReference: string;
  paymentReference: string;
}

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.token;
  }

  const credentials = Buffer.from(`${env.MONNIFY_API_KEY}:${env.MONNIFY_SECRET_KEY}`).toString("base64");
  const response = await fetch(`${env.MONNIFY_BASE_URL}/api/v1/auth/login`, {
    method: "POST",
    headers: { Authorization: `Basic ${credentials}` },
  });

  const json = await response.json();
  if (!response.ok || !json.requestSuccessful) {
    throw new Error(json.responseMessage ?? "Failed to authenticate with Monnify");
  }

  const token = json.responseBody.accessToken as string;
  const expiresIn = (json.responseBody.expiresIn as number) ?? 3600;
  cachedToken = { token, expiresAt: Date.now() + (expiresIn - 60) * 1000 };
  return token;
}

export async function initializeMonnifyTransaction(args: InitializeArgs): Promise<InitializeResult> {
  const token = await getAccessToken();

  const response = await fetch(`${env.MONNIFY_BASE_URL}/api/v1/merchant/transactions/init-transaction`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: args.amountNaira,
      customerName: args.customerName,
      customerEmail: args.customerEmail,
      paymentReference: args.paymentReference,
      paymentDescription: args.paymentDescription,
      currencyCode: "NGN",
      contractCode: env.MONNIFY_CONTRACT_CODE,
      redirectUrl: args.redirectUrl,
    }),
  });

  const json = await response.json();
  if (!response.ok || !json.requestSuccessful) {
    throw new Error(json.responseMessage ?? "Failed to initialize Monnify transaction");
  }

  return {
    checkoutUrl: json.responseBody.checkoutUrl,
    transactionReference: json.responseBody.transactionReference,
    paymentReference: json.responseBody.paymentReference,
  };
}

export function verifyMonnifySignature(rawBody: string, signature: string | null): boolean {
  if (!signature) return false;
  const hash = crypto.createHmac("sha512", env.MONNIFY_SECRET_KEY).update(rawBody).digest("hex");
  return hash === signature;
}
