import { NextResponse } from 'next/server';
import { env } from '@/lib/env';
import { exchangeFigmaCode, saveFigmaConnection } from '@/server/integrations/figma';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');

  if (!code || !state) {
    return NextResponse.redirect(
      new URL('/profile/edit?tab=figma&error=missing_code', env.NEXT_PUBLIC_APP_URL),
    );
  }

  try {
    let stateData: { userId?: string; timestamp?: number } = {};
    try {
      stateData = JSON.parse(Buffer.from(state, 'base64url').toString('utf8'));
    } catch {
      return NextResponse.redirect(
        new URL('/profile/edit?tab=figma&error=invalid_state', env.NEXT_PUBLIC_APP_URL),
      );
    }

    if (!stateData.userId) {
      return NextResponse.redirect(
        new URL('/profile/edit?tab=figma&error=invalid_user', env.NEXT_PUBLIC_APP_URL),
      );
    }

    // Exchange code for tokens
    const tokens = await exchangeFigmaCode(code);

    // Save with AES-256-GCM encryption
    await saveFigmaConnection(stateData.userId, tokens);

    return NextResponse.redirect(
      new URL('/profile/edit?tab=figma&connected=true', env.NEXT_PUBLIC_APP_URL),
    );
  } catch (error) {
    console.error('Figma OAuth callback error:', error);
    return NextResponse.redirect(
      new URL('/profile/edit?tab=figma&error=exchange_failed', env.NEXT_PUBLIC_APP_URL),
    );
  }
}
