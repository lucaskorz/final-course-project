import { SendMessageBatchCommand } from "@aws-sdk/client-sqs";
import type { S3EventRecord } from "aws-lambda";
import { randomUUID } from "node:crypto";
import { sqsClient } from "../clients/sqsClient";
import { env } from "../config/env";
import type { IController } from "../types/IController";
import type { IHttpRequest, IHttpResponse } from "../types/IHttp";
import { chunk } from "../utils/chunk";

export class NewS3ObjectTriggerController
  implements IController<undefined, S3EventRecord>
{
  async handler(
    request: IHttpRequest<undefined, S3EventRecord>
  ): Promise<IHttpResponse> {
    if (!request?.records) {
      console.log({ req: request });
      return { statusCode: 204 };
    }

    const queueUrl = env.IMAGE_PROCESSING_QUEUE_URL!;
    const batches = chunk(request.records, 10);

    for (const recordsBatch of batches) {
      const entries = recordsBatch.map((record) => ({
        Id: randomUUID(),
        MessageBody: JSON.stringify({
          bucket: record.s3.bucket.name,
          key: record.s3.object.key,
        }),
      }));

      await sqsClient.send(
        new SendMessageBatchCommand({
          QueueUrl: queueUrl,
          Entries: entries,
        })
      );
    }

    return { statusCode: 204 };
  }
}
