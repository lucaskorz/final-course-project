import { makeCreateLiveController } from "../factories/makeCreateLive";
import { makeHandler } from "../middy/makeHandler";
import { makeRoutesHandler } from "../middy/makeRoutesHandler";

export const handler = makeRoutesHandler([
  {
    path: "/lives",
    method: "POST",
    handler: makeHandler(makeCreateLiveController()),
  },
]);
