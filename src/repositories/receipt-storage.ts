import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import type { ReceiptStorage } from "./types.ts";

function receiptExtension(contentType: string) {
  if (contentType === "image/png") return "png";
  if (contentType === "image/webp") return "webp";
  return "jpg";
}

function contentTypeFromKey(objectKey: string) {
  if (objectKey.endsWith(".png")) return "image/png";
  if (objectKey.endsWith(".webp")) return "image/webp";
  return "image/jpeg";
}

function getS3Client() {
  const region = process.env.AWS_REGION;
  if (!region) throw new Error("AWS_REGION is required");

  return new S3Client({
    region,
    endpoint: process.env.AWS_S3_URL || undefined,
    forcePathStyle: Boolean(process.env.AWS_S3_URL),
    credentials:
      process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
        ? {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
          }
        : undefined,
  });
}

export function createS3ReceiptStorage(): ReceiptStorage {
  const bucket = process.env.AWS_BUCKET;
  if (!bucket) throw new Error("AWS_BUCKET is required");
  const client = getS3Client();

  return {
    async putReceipt({ claimId, contentType, body }) {
      const objectKey = `receipts/${claimId}.${receiptExtension(contentType)}`;
      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: objectKey,
          Body: body,
          ContentType: contentType,
        }),
      );
      return { objectKey };
    },
    async getReceipt({ objectKey }) {
      try {
        const result = await client.send(
          new GetObjectCommand({
            Bucket: bucket,
            Key: objectKey,
          }),
        );
        const bytes = result.Body ? new Uint8Array(await result.Body.transformToByteArray()) : null;
        if (!bytes) return null;
        return {
          body: bytes,
          contentType: result.ContentType || contentTypeFromKey(objectKey),
        };
      } catch {
        return null;
      }
    },
  };
}
