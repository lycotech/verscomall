import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  ADMIN_SESSION_SECRET: z.string().min(16),
  ADMIN_EMAIL: z.string().email(),
  APP_BASE_URL: z.string().min(1),
  PAYSTACK_SECRET_KEY: z.string().optional().default(""),
  PAYSTACK_PUBLIC_KEY: z.string().optional().default(""),
  MONNIFY_API_KEY: z.string().optional().default(""),
  MONNIFY_SECRET_KEY: z.string().optional().default(""),
  MONNIFY_CONTRACT_CODE: z.string().optional().default(""),
  MONNIFY_BASE_URL: z.string().optional().default("https://sandbox.monnify.com"),
  SMTP_HOST: z.string().optional().default(""),
  SMTP_PORT: z.string().optional().default("587"),
  SMTP_USER: z.string().optional().default(""),
  SMTP_PASS: z.string().optional().default(""),
  SMTP_FROM: z.string().optional().default("Verscomall <no-reply@verscomall.local>"),
});

export const env = envSchema.parse(process.env);
