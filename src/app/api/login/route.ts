import { AUTH_CREDENTIALS } from '@/lib/auth';
import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(request: Request) {
  const { username, password } = await request.json();

  const hashed = crypto
    .createHash('sha256')
    .update(password)
    .digest('hex');

  if (
    username === AUTH_CREDENTIALS.username &&
    hashed === AUTH_CREDENTIALS.passwordHash
  ) {
    const response = NextResponse.json({ success: true });
    response.cookies.set('auth', 'true', {
      httpOnly: true,
      maxAge: 60 * 60 * 24,
    });
    return response;
  }

  return NextResponse.json({ success: false }, { status: 401 });
}
