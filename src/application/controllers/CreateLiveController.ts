import { PutObjectCommand } from "@aws-sdk/client-s3";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";
import z from "zod";
import { dynamoClient } from "../clients/dynamoClient";
import { s3Client } from "../clients/s3Client";
import { env } from "../config/env";
import { HttpError } from "../errors/HttpError";
import type { IController } from "../types/IController";
import type { IHttpRequest, IHttpResponse } from "../types/IHttp";
import { extractFileInfo } from "../utils/extractFileInfo";

const schema = z.object({
  title: z.string().min(1),
  number: z.number().min(0),
  fileName: z.string().min(0),
});

type LiveRequestType = z.infer<typeof schema>;

export class CreateLiveController implements IController<LiveRequestType> {
  async handler(
    request: IHttpRequest<LiveRequestType>
  ): Promise<IHttpResponse> {
    const { success, data, error } = schema.safeParse(request.body);

    if (!success) {
      throw new HttpError(400, { error: error.issues });
    }

    const { number, title, fileName } = data;
    const { extension } = extractFileInfo(fileName);
    const liveId = randomUUID();
    const thumbnailKey = `uploads/${randomUUID()}.${extension}`;

    const putItemCommand = new PutCommand({
      TableName: env.LIVES_TABLE,
      Item: {
        id: liveId,
        number,
        title,
        thumbnailKey,
      },
    });

    const putObjectCommand = new PutObjectCommand({
      Bucket: env.LIVES_IMAGE_BUCKET,
      Key: thumbnailKey,
      Metadata: {
        liveid: liveId,
      },
    });

    const uploadUrl = await getSignedUrl(s3Client, putObjectCommand, {
      expiresIn: 600,
    });

    await dynamoClient.send(putItemCommand);

    return {
      statusCode: 201,
      body: { liveId, uploadUrl },
    };
  }
}
