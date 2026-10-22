import { NextResponse } from 'next/server';
import { requireSession } from '@/server/authorization';
import { checkRateLimit } from '@/server/rate-limiter';
import { generateCloudinarySignature } from '@/server/integrations/cloudinary';

export async function POST() {
  try {
    const session = await requireSession();

    // Rate limit: 15 uploads per 60 seconds
    const rl = checkRateLimit(`upload:thumbnail:${session.user.id}`, 15, 60);

    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please wait a moment before uploading again.' },
        { status: 429 },
      );
    }

    const signedPayload = generateCloudinarySignature({
      folder: `brethren/thumbnails/${session.user.id}`,
      publicId: `thumb_${Date.now()}`,
    });

    return NextResponse.json(signedPayload);
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) {
      return NextResponse.json(
        { error: (error as { message?: string }).message || 'Unauthorized' },
        { status: (error as { statusCode: number }).statusCode },
      );
    }
    return NextResponse.json({ error: 'Failed to sign thumbnail upload' }, { status: 500 });
  }
}
