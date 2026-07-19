import "server-only";
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env } from "@/app/(operational-dashboard)/lib/env";

let _client: S3Client | null = null;

function client(): S3Client {
  if (_client) return _client;
  const cfg = env.s3();
  _client = new S3Client({
    region: cfg.region,
    endpoint: cfg.endpoint,
    forcePathStyle: true,
    credentials: { accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey },
  });
  return _client;
}

export function buildKey(folder: string, filename: string): string {
  const clean = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  const stamp = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
  return `${folder.replace(/\/+$/, "")}/${stamp}-${clean}`;
}

export function publicUrl(key: string): string {
  const cfg = env.s3();
  const base = cfg.publicUrl || `${cfg.endpoint}/${cfg.bucket}`;
  return `${base.replace(/\/+$/, "")}/${key}`;
}

export async function uploadBuffer(key: string, body: Buffer | Uint8Array, contentType: string): Promise<string> {
  const cfg = env.s3();
  await client().send(new PutObjectCommand({ Bucket: cfg.bucket, Key: key, Body: body, ContentType: contentType }));
  return publicUrl(key);
}

export async function presignUpload(key: string, contentType: string, expiresIn = 300) {
  const cfg = env.s3();
  const cmd = new PutObjectCommand({ Bucket: cfg.bucket, Key: key, ContentType: contentType });
  const uploadUrl = await getSignedUrl(client(), cmd, { expiresIn });
  return { uploadUrl, publicUrl: publicUrl(key), key };
}

export async function presignDownload(key: string, expiresIn = 300): Promise<string> {
  const cfg = env.s3();
  const cmd = new GetObjectCommand({ Bucket: cfg.bucket, Key: key });
  return getSignedUrl(client(), cmd, { expiresIn });
}

export async function deleteObject(key: string): Promise<void> {
  const cfg = env.s3();
  await client().send(new DeleteObjectCommand({ Bucket: cfg.bucket, Key: key }));
}
