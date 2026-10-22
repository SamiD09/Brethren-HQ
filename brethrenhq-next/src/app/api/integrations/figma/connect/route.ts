import { NextResponse } from 'next/server';
import { requireSession } from '@/server/authorization';
import { env } from '@/lib/env';

export async function GET() {
  try {
    const session = await requireSession();

    if (!env.FIGMA_CLIENT_ID) {
      return NextResponse.json(
        { error: 'Figma integration is not configured in this environment.' },
        { status: 500 },
      );
    }

    const statePayload = Buffer.from(
      JSON.stringify({
        userId: session.user.id,
        timestamp: Date.now(),
      }),
    ).toString('base64url');

    const authUrl = new URL('https://www.figma.com/oauth');
    authUrl.searchParams.set('client_id', env.FIGMA_CLIENT_ID);
    authUrl.searchParams.set('redirect_uri', env.FIGMA_REDIRECT_URI);
    authUrl.searchParams.set('scope', 'files:read');
    authUrl.searchParams.set('state', statePayload);
    authUrl.searchParams.set('response_type', 'code');

    return NextResponse.redirect(authUrl.toString());
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) {
      return NextResponse.redirect(new URL('/login', env.NEXT_PUBLIC_APP_URL));
    }
    return NextResponse.json({ error: 'Failed to initiate Figma OAuth' }, { status: 500 });
  }
}
