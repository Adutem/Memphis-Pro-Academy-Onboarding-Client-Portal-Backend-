import { config } from "@/config";
import { INTAKE_FILE_FIELDS, IntakeFileField } from "@/constants";
import { SubmitIntakeDto } from "@/decorators";
import { throwServerError } from "@/helpers";
import { IntakeFiles } from "@/interfaces";
import { AppLogger, MailAttachment, MailService } from "@/utils";

const SUBMISSION_FAILED = "We couldn't submit your form right now. Please try again shortly.";

export class IntakeService {
  private static instance: IntakeService;

  private readonly mailService: MailService;

  private constructor() {
    this.mailService = MailService.getInstance();
  }

  static getInstance(): IntakeService {
    if (!this.instance) this.instance = new IntakeService();
    return this.instance;
  }

  /** Emails the filled-in form, with the uploaded documents attached, to the intake inbox(es). */
  async submit(dto: SubmitIntakeDto, files: IntakeFiles) {
    // Honeypot filled in: pretend it worked so bots don't learn to skip it
    if (dto.companyWebsite) return { data: null, message: "Intake form submitted" };

    const { recipients } = config.intake;
    if (!recipients.length) {
      AppLogger.error("[INTAKE] INTAKE_RECIPIENTS is not set, nowhere to send the form");
      throwServerError(SUBMISSION_FAILED);
    }

    const attachments = this.buildAttachments(files);
    const fullName = `${dto.firstName} ${dto.lastName}`;

    try {
      await this.mailService.send({
        to: recipients,
        replyTo: dto.email,
        subject: `New client intake: ${fullName}`,
        template: "intake-submission",
        locals: {
          ...dto,
          fullName,
          interests: dto.interests.join(", "),
          referredBy: dto.referredBy || "N/A",
          submittedAt: new Date().toUTCString(),
          attachmentGroups: this.describeAttachments(files),
        },
        text: this.buildPlainText(dto, fullName),
        attachments,
      });
    } catch (error) {
      AppLogger.error("[INTAKE] Failed to send the intake email :: ", (error as Error)?.message);
      throwServerError(SUBMISSION_FAILED);
    }

    return { data: null, message: "Thank you! Your intake form was submitted successfully." };
  }

  private buildAttachments(files: IntakeFiles): MailAttachment[] {
    return (Object.keys(INTAKE_FILE_FIELDS) as IntakeFileField[]).flatMap((field) =>
      files[field].map((file, index) => ({
        filename: `${INTAKE_FILE_FIELDS[field].label.replace(/\s+/g, "-")}-${index + 1}-${this.safeName(file.originalname)}`,
        content: file.buffer,
        contentType: file.mimetype,
      })),
    );
  }

  private describeAttachments(files: IntakeFiles) {
    return (Object.keys(INTAKE_FILE_FIELDS) as IntakeFileField[]).map((field) => ({
      label: INTAKE_FILE_FIELDS[field].label,
      count: files[field].length,
    }));
  }

  /** Keeps the extension, drops anything that could break a header or a path. */
  private safeName(name: string) {
    return name.replace(/[^\w.-]+/g, "_").slice(-80);
  }

  private buildPlainText(dto: SubmitIntakeDto, fullName: string) {
    return [
      `New client intake: ${fullName}`,
      "",
      `Email: ${dto.email}`,
      `Phone: ${dto.phone}`,
      `Address: ${dto.address}, ${dto.city}, ${dto.state} ${dto.postalCode}, ${dto.country}`,
      `Interested in: ${dto.interests.join(", ")}`,
      `Referred by: ${dto.referredBy || "N/A"}`,
      "",
      `Credit monitoring: ${dto.creditMonitoringService}`,
      `Username: ${dto.creditMonitoringUsername}`,
      `Password: ${dto.creditMonitoringPassword}`,
      `SSN: ${dto.ssn}`,
      "",
      `Equifax username: ${dto.equifaxUsername}`,
      `Equifax password: ${dto.equifaxPassword}`,
      "",
      `TransUnion username: ${dto.transunionUsername}`,
      `TransUnion password: ${dto.transunionPassword}`,
      "",
      `Experian username: ${dto.experianUsername}`,
      `Experian password: ${dto.experianPassword}`,
      "",
      "ID, proof of address and SSN pictures are attached.",
    ].join("\n");
  }
}
