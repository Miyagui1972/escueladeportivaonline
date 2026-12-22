import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const region = process.env.AWS_REGION || 'us-west-2';
const bucket = process.env.AWS_BUCKET_NAME || '';
const folderPrefix = process.env.AWS_FOLDER_PREFIX || '';

export const s3Client = new S3Client({ region });

export function buildKey(...parts: string[]): string {
  const clean = parts.filter(Boolean).join('/').replace(/^\/+/, '');
  return `${folderPrefix}${clean}`;
}

export async function uploadBuffer(
  key: string,
  body: Buffer,
  contentType: string
): Promise<string> {
  await s3Client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
    })
  );
  return key;
}

export async function getDownloadUrl(key: string, expiresIn = 3600): Promise<string> {
  const command = new GetObjectCommand({ Bucket: bucket, Key: key });
  return getSignedUrl(s3Client, command, { expiresIn });
}
