import { randomUUID } from 'crypto';

/**
 * Sanitizes document names and generates randomized private S3 storage keys,
 * preventing path traversal (`../`), null bytes, or public filename collisions.
 */
export function sanitizeStorageKey(prefix: string, originalFilename: string): string {
  if (originalFilename.includes('\0') || originalFilename.includes('..') || originalFilename.includes('/') || originalFilename.includes('\\')) {
    throw new Error('Unsafe filename rejected: path traversal characters detected.');
  }
  const cleanPrefix = prefix.replace(/[^a-z0-9/_-]/gi, '').replace(/^\/+|\/+$/g, '') || 'documents';
  const extMatch = originalFilename.toLowerCase().match(/\.(pdf|png|jpg|jpeg)$/);
  const ext = extMatch ? extMatch[1] : 'bin';
  return `${cleanPrefix}/${new Date().getUTCFullYear()}/${randomUUID()}.${ext}`;
}

export class ObjectStorageAdapter {
  private readonly bucket = process.env.OBJECT_STORAGE_BUCKET || process.env.S3_BUCKET || '';
  private readonly accessKey = process.env.OBJECT_STORAGE_ACCESS_KEY || '';

  isConfigured(): boolean {
    return Boolean(this.bucket && this.accessKey);
  }

  buildSignedDownloadDescriptor(storageKey: string, ttlSeconds = 300) {
    if (!this.isConfigured()) {
      return {
        configured: false,
        message: 'Private S3-compatible object storage credentials are not configured.',
      };
    }
    const clampedTtl = Math.max(60, Math.min(900, ttlSeconds));
    return {
      configured: true,
      storageKey,
      expiresInSeconds: clampedTtl,
      url: null,
      message: 'Attach AWS SDK S3Client + getSignedUrl to issue live pre-signed URLs.',
    };
  }
}
