import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const isLoggedIn = request.cookies.get('auth')?.value === 'true';

  if (!isLoggedIn && request.nextUrl.pathname.startsWith('/cutting')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}


// Protect specific routes
export const config = {
  matcher: ['/cutting/:path*'],
};
