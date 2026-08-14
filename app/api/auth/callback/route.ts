import { NextRequest, NextResponse } from 'next/server';
import { exchangeOAuthCodeForToken, fetchMezonUserInfo } from '@/lib/mezon/oauth';
import { getSession } from '@/lib/auth/session';
import { mockDb } from '@/lib/supabase/mock-db';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const savedState = req.cookies.get('oauth_state')?.value;

  console.log('[OAuth Callback] Received params:', {
    hasCode: !!code,
    state,
    savedState,
  });

  if (!code) {
    console.error('[OAuth Callback] Missing code parameter');
    return NextResponse.redirect(new URL('/login?error=no_code', req.url));
  }

  // If savedState exists, verify it matches
  if (savedState && state && state !== savedState) {
    console.warn('[OAuth Callback] State mismatch warning:', { state, savedState });
  }

  try {
    const tokens = await exchangeOAuthCodeForToken(code);
    console.log('[OAuth Callback] Tokens received:', { hasAccessToken: !!tokens?.access_token });

    if (!tokens.access_token) {
      return NextResponse.redirect(new URL('/login?error=no_token', req.url));
    }

    const userInfo = await fetchMezonUserInfo(tokens.access_token);
    console.log('[OAuth Callback] User info fetched:', userInfo);

    const mezonId = String(userInfo.user_id || userInfo.id || userInfo.sub);
    const username = userInfo.username || userInfo.preferred_username || userInfo.display_name || userInfo.name || `user_${mezonId}`;
    const displayName = userInfo.display_name || userInfo.name || username;
    const avatarUrl = userInfo.avatar || userInfo.avatar_url || userInfo.picture;

    const userSession = await mockDb.findOrCreateUser({
      mezon_id: mezonId,
      username,
      display_name: displayName,
      avatar_url: avatarUrl,
    });

    const session = await getSession();
    session.user = userSession;
    await session.save();

    console.log('[OAuth Callback] Logged in successfully:', userSession.display_name);

    return NextResponse.redirect(new URL('/exam', req.url));
  } catch (error) {
    console.error('[OAuth Callback] Authentication failed:', error);
    return NextResponse.redirect(new URL('/login?error=auth_failed', req.url));
  }
}
