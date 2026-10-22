import { NextResponse } from 'next/server';
import { requireSession } from '@/server/authorization';
import { checkRateLimit } from '@/server/rate-limiter';
import { scrapeUrlMetadata } from '@/server/integrations/metadata-scraper';

export async function POST(request: Request) {
  try {
    const session = await requireSession();

    const rl = checkRateLimit(`scrape:${session.user.id}`, 20, 60);
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please wait a moment.' },
        { status: 429 },
      );
    }

    const body = await request.json().catch(() => ({}));
    const targetUrl = typeof body?.url === 'string' ? body.url.trim() : '';

    if (!targetUrl || !targetUrl.startsWith('https://')) {
      return NextResponse.json(
        { error: 'A valid HTTPS URL is required.' },
        { status: 400 },
      );
    }

    const metadata = await scrapeUrlMetadata(targetUrl);
    return NextResponse.json({ success: true, data: metadata });
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) {
      return NextResponse.json(
        { error: (error as { message?: string }).message || 'Unauthorized' },
        { status: (error as { statusCode: number }).statusCode },
      );
    }
    const message = error instanceof Error ? error.message : 'Failed to scrape URL metadata';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
