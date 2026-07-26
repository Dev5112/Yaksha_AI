import { env } from "../config/env";
import { logger } from "./logger";

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface EmailProvider {
  send(payload: EmailPayload): Promise<void>;
}

// ── Console stub (dev default) ───────────────────────────────
class ConsoleEmailProvider implements EmailProvider {
  async send(payload: EmailPayload): Promise<void> {
    logger.info(
      {
        to: payload.to,
        subject: payload.subject,
        text: payload.text ?? payload.html,
      },
      "📧 [EMAIL STUB] Would send email"
    );
  }
}

// ── SMTP provider (production) ───────────────────────────────
class SmtpEmailProvider implements EmailProvider {
  async send(payload: EmailPayload): Promise<void> {
    // Dynamically import nodemailer only if configured
    const nodemailer = await import("nodemailer");
    const transporter = nodemailer.default.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT ?? 587,
      secure: (env.SMTP_PORT ?? 587) === 465,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    });

    await transporter.sendMail({
      from: env.EMAIL_FROM,
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
    });

    logger.info({ to: payload.to, subject: payload.subject }, "Email sent");
  }
}

export const emailProvider: EmailProvider =
  env.EMAIL_PROVIDER === "smtp"
    ? new SmtpEmailProvider()
    : new ConsoleEmailProvider();
