// src/app/api/login/route.ts
import { NextResponse } from 'next/server';
import { AUTH_CREDENTIALS, signToken } from '@/lib/auth';
import crypto from 'crypto';

export async function POST(request: Request) {
  const { username, password } = await request.json();

  const hashed = crypto.createHash('sha256').update(password).digest('hex');

  if (
    username === AUTH_CREDENTIALS.username &&
    hashed === AUTH_CREDENTIALS.passwordHash
  ) {
    const token = await signToken({ username });

    const response = NextResponse.json({ success: true });

    response.cookies.set({
      name: 'token',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production' ? true : false,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24,
    });

    return response;
  }

  return NextResponse.json({ success: false }, { status: 401 });
}
