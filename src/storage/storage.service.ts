import { Injectable, Logger } from '@nestjs/common';
import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'crypto';

// تخزين المستندات (تراخيص الشركاء) على Cloudflare R2 — متوافق مع S3 API.
// مقصود إنه منفصل عن أي volume محلي بالسيرفر (زي جلسة الواتساب) عشان ما يصير خطر
// نفقد مستندات قانونية بالغلط لو انمسح مجلد الواتساب من لوحة الإدارة.
@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly client: S3Client;
  private readonly bucket: string;
  readonly configured: boolean;

  constructor() {
    this.bucket = process.env.R2_BUCKET_NAME || '';
    this.configured = Boolean(
      process.env.R2_ACCOUNT_ID && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY && this.bucket,
    );
    this.client = new S3Client({
      region: 'auto',
      endpoint: process.env.R2_ENDPOINT || `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
      },
    });
    if (!this.configured) {
      this.logger.warn('R2 غير مُعدّ (متغيرات البيئة ناقصة) — رفع المستندات ما راح يشتغل لين تضيفينها');
    }
  }

  async uploadBuffer(buffer: Buffer, contentType: string, originalFilename: string): Promise<string> {
    const key = `licenses/${randomUUID()}-${sanitizeFilename(originalFilename)}`;
    await this.client.send(
      new PutObjectCommand({ Bucket: this.bucket, Key: key, Body: buffer, ContentType: contentType }),
    );
    return key;
  }

  async getSignedDownloadUrl(key: string, expiresInSeconds = 900): Promise<string> {
    const command = new GetObjectCommand({ Bucket: this.bucket, Key: key });
    return getSignedUrl(this.client, command, { expiresIn: expiresInSeconds });
  }
}

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9.\-_]/g, '_').slice(-80);
}
