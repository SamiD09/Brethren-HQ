import crypto from 'crypto';
import { env } from '@/lib/env';

export interface CloudinarySignatureParams {
  folder: string;
  publicId?: string;
  transformation?: string;
  timestamp?: number;
}

export interface CloudinarySignedPayload {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  folder: string;
  publicId?: string;
}

/**
 * Generates a SHA-1 signature for Cloudinary direct client uploads according
 * to Cloudinary's signed upload specifications.
 */
export function generateCloudinarySignature(params: CloudinarySignatureParams): CloudinarySignedPayload {
  const timestamp = params.timestamp || Math.round(Date.now() / 1000);
  const folder = params.folder;

  // Build sorted params object (Cloudinary requires alphabetical parameter sorting)
  const sortedParams: Record<string, string | number> = {
    folder,
    timestamp,
  };

  if (params.publicId) {
    sortedParams.public_id = params.publicId;
  }

  if (params.transformation) {
    sortedParams.transformation = params.transformation;
  }

  const serialized = Object.keys(sortedParams)
    .sort()
    .map((key) => `${key}=${sortedParams[key]}`)
    .join('&');

  const secret = env.CLOUDINARY_API_SECRET || 'dev_dummy_secret';
  const toSign = `${serialized}${secret}`;
  const signature = crypto.createHash('sha1').update(toSign).digest('hex');

  return {
    signature,
    timestamp,
    apiKey: env.CLOUDINARY_API_KEY || 'dev_dummy_key',
    cloudName: env.CLOUDINARY_CLOUD_NAME || 'dev_dummy_cloud',
    folder,
    publicId: params.publicId,
  };
}
