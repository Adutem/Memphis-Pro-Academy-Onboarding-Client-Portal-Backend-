import fs from "fs";
import path from "path";
import Handlebars from "handlebars";
import nodemailer, { Transporter } from "nodemailer";
import { config } from "@/config";
import { AppLogger } from "../logger";

export interface MailAttachment {
  filename: string;
  content: Buffer;
  contentType: string;
}

export interface SendMailOptions {
  to: string | string[];
  subject: string;
  template: string; // folder name under src/emails
  locals: Record<string, unknown>;
  text: string; // plain-text fallback
  replyTo?: string;
  attachments?: MailAttachment[];
}

export class MailService {
  private static instance: MailService;

  private readonly transport: Transporter;
  private readonly usesStubTransport: boolean;
  private readonly templates = new Map<string, Handlebars.TemplateDelegate>();

  private constructor() {
    const { smtp } = config.mail;
    this.usesStubTransport = !smtp.host;

    this.transport = this.usesStubTransport
      ? nodemailer.createTransport({ jsonTransport: true })
      : nodemailer.createTransport({
          host: smtp.host,
          port: smtp.port,
          secure: smtp.port === 465,
          auth: { user: smtp.user, pass: smtp.password },
        });

    if (this.usesStubTransport) {
      AppLogger.warn("[MAIL] MAIL_SMTP_HOST is not set, emails will be built but not delivered");
    }
  }

  static getInstance(): MailService {
    if (!this.instance) this.instance = new MailService();
    return this.instance;
  }

  /** Compiles `src/emails/<template>/html.hbs` once and reuses it. */
  private getTemplate(template: string) {
    let compiled = this.templates.get(template);
    if (!compiled) {
      const file = path.resolve(__dirname, "../../emails", template, "html.hbs");
      compiled = Handlebars.compile(fs.readFileSync(file, "utf8"));
      this.templates.set(template, compiled);
    }
    return compiled;
  }

  async send({ to, subject, template, locals, text, replyTo, attachments }: SendMailOptions) {
    const html = this.getTemplate(template)({ ...locals, year: new Date().getFullYear() });

    await this.transport.sendMail({
      from: config.mail.sender,
      to,
      replyTo,
      subject,
      text,
      html,
      attachments,
    });

    // Log metadata only, never the content (it holds personal data)
    AppLogger.info(
      `[MAIL] "${subject}" ${this.usesStubTransport ? "built (stub transport)" : "sent"} (${attachments?.length ?? 0} attachments)`,
    );
  }
}
