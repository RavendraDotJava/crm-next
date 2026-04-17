import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

function getSecretKey() {
  const s = process.env.AUTH_SECRET || 'dev-crm-auth-secret-change-in-production-min-32-chars';
  return new TextEncoder().encode(s);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith('/api/auth/login') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    /\.[a-zA-Z0-9]+$/.test(pathname)
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get('crm_session')?.value;

  if (pathname.startsWith('/login')) {
    if (token) {
      try {
        await jwtVerify(token, getSecretKey(), { algorithms: ['HS256'] });
        return NextResponse.redirect(new URL('/dashboard', request.url));
      } catch {
        return NextResponse.next();
      }
    }
    return NextResponse.next();
  }

  if (!token) {
    const login = new URL('/login', request.url);
    login.searchParams.set('from', pathname);
    return NextResponse.redirect(login);
  }

  try {
    await jwtVerify(token, getSecretKey(), { algorithms: ['HS256'] });
    return NextResponse.next();
  } catch {
    const login = new URL('/login', request.url);
    login.searchParams.set('from', pathname);
    return NextResponse.redirect(login);
  }
}

export const config = {
  matcher: ['/', '/dashboard/:path*', '/contacts/:path*', '/deals/:path*', '/tasks/:path*', '/reports/:path*', '/settings/:path*'],
};
