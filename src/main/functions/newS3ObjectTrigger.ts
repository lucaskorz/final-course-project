import { makeNewS3ObjectTriggerController } from "../factories/makeNewS3ObjectTriggerController";
import { makeHandler } from "../middy/makeHandler";

export const handler = makeHandler(makeNewS3ObjectTriggerController());
