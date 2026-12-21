import { Request, Response } from "express";
import { SubmitIntakeDto } from "@/decorators";
import { sendSuccessResponse } from "@/helpers";
import { GenericReq, IntakeFiles } from "@/interfaces";
import { IntakeService } from "@/services";

export class IntakeController {
  private static instance: IntakeController;

  private readonly intakeService: IntakeService;

  constructor() {
    this.intakeService = IntakeService.getInstance();
  }

  static getInstance(): IntakeController {
    if (!this.instance) {
      this.instance = new IntakeController();
    }
    return this.instance;
  }

  submit = async (req: GenericReq<SubmitIntakeDto>, res: Response) => {
    const data = await this.intakeService.submit(req.body, (req as Request).files as unknown as IntakeFiles);
    return sendSuccessResponse(res, data);
  };
}
