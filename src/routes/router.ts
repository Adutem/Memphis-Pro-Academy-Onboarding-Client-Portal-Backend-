import { createRouter } from "@/helpers";
import { intakeRouter } from "./intake.routes";

export const appRouter = createRouter();

appRouter.use("/intake", intakeRouter);
