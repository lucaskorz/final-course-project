import { makeProcessImageController } from "../factories/makeProcessImage";
import { makeHandler } from "../middy/makeHandler";

export const handler = makeHandler(makeProcessImageController());
