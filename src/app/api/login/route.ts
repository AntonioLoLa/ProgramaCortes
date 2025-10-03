// src/app/api/logout/route.ts
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const loginUrl = new URL('/login', request.url);

  const response = NextResponse.redirect(loginUrl);

  response.cookies.set({
    name: 'token',
    value: '',
    maxAge: 0,
    path: '/',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  });

  return response;
}
