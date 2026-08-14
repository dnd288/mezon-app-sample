import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getMezonOAuthAuthUrl } from '@/lib/mezon/oauth';

export async function GET() {
  const state = crypto.randomBytes(16).toString('hex');
  const authUrl = getMezonOAuthAuthUrl(state);

  const response = NextResponse.redirect(authUrl);
  response.cookies.set('oauth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 600, // 10 minutes
  });

  return response;
}
