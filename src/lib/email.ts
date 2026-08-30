import nodemailer from "nodemailer";
import { env } from "@/lib/env";

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter | null {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: Number(env.SMTP_PORT),
      secure: Number(env.SMTP_PORT) === 465,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    });
  }
  return transporter;
}

export async function sendEmail(to: string, subject: string, html: string): Promise<void> {
  const client = getTransporter();
  if (!client) {
    console.warn(`[email] SMTP not configured, skipping email to ${to}: ${subject}`);
    return;
  }
  await client.sendMail({ from: env.SMTP_FROM, to, subject, html });
}

export function getAdminNotificationEmail(): string {
  return env.ADMIN_EMAIL;
}
