import dotenv from "dotenv";
import path from "path";

// Get current node environment
const env = process.env.NODE_ENV || "development";

// `.env` first, then `.env.<NODE_ENV>` on top of it (neither is required on a host that injects real env vars)
dotenv.config({ path: path.resolve(process.cwd(), ".env"), quiet: true });
dotenv.config({ path: path.resolve(process.cwd(), `.env.${env}`), override: true, quiet: true });

const list = (value?: string) =>
  (value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export const config = {
  env,
  isProduction: env === "production",
  port: Number.parseInt(process.env.PORT!) || 5000,
  hostname: process.env.HOST,
  corsOrigins: list(process.env.CORS_ORIGINS),
  mail: {
    sender: process.env.MAIL_SENDER || "Memphis Pro Academy Intake <no-reply@localhost>",
    smtp: {
      host: process.env.MAIL_SMTP_HOST || "",
      port: Number.parseInt(process.env.MAIL_SMTP_PORT!) || 465,
      user: process.env.MAIL_SMTP_USER || "",
      password: process.env.MAIL_SMTP_PASSWORD || "",
    },
  },
  intake: {
    recipients: list(process.env.INTAKE_RECIPIENTS),
    // Keep under the mailbox attachment limit (Gmail: 25 MB per email); use 4 on Vercel (4.5 MB request limit)
    maxTotalUploadMb: Number.parseFloat(process.env.MAX_TOTAL_UPLOAD_MB!) || 20,
  },
};
