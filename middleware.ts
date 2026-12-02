import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyAdminToken, createAdminToken } from './lib/admin-session';

const SECRET = process.env.NEXTAUTH_SECRET || "dev-secret-change-in-production-abc123xyz";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect Admin UI
  if (pathname.startsWith('/admin')) {
    const sessionCookie = request.cookies.get('admin_session')?.value;

    // Login page
    if (pathname === '/admin') {
      if (sessionCookie) {
        const payload = await verifyAdminToken(sessionCookie, SECRET);
        if (payload && payload.role === 'admin') {
          const now = Date.now();
          if (now - payload.lastActiveTime <= 15 * 60 * 1000) {
            return NextResponse.redirect(new URL('/admin/dashboard', request.url));
          }
        }
      }
      return NextResponse.next();
    }

    // Other admin pages
    if (!sessionCookie) {
      return NextResponse.redirect(new URL('/admin', request.url));
    }

    const payload = await verifyAdminToken(sessionCookie, SECRET);
    if (!payload || payload.role !== 'admin') {
      const response = NextResponse.redirect(new URL('/admin', request.url));
      response.cookies.delete('admin_session');
      return response;
    }

    // Check inactivity
    const now = Date.now();
    if (now - payload.lastActiveTime > 15 * 60 * 1000) {
      const response = NextResponse.redirect(new URL('/admin', request.url));
      response.cookies.delete('admin_session');
      return response;
    }

    // Sliding window: update lastActiveTime
    const newPayload = { ...payload, lastActiveTime: now };
    const newToken = await createAdminToken(newPayload, SECRET);

    const isHttps =
      request.headers.get("x-forwarded-proto") === "https" ||
      request.nextUrl.protocol === "https:";

    const response = NextResponse.next();
    response.cookies.set('admin_session', newToken, {
      httpOnly: true,
      secure: isHttps,
      sameSite: 'lax',
      path: '/',
      maxAge: 15 * 60, // 15 mins
    });
    return response;
  }

  // Protect Admin API
  if (pathname.startsWith('/api/admin')) {
    // Exclude login
    if (pathname === '/api/admin/login') {
      return NextResponse.next();
    }

    const sessionCookie = request.cookies.get('admin_session')?.value;
    if (!sessionCookie) {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const payload = await verifyAdminToken(sessionCookie, SECRET);
    if (!payload || payload.role !== 'admin') {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Check inactivity
    const now = Date.now();
    if (now - payload.lastActiveTime > 15 * 60 * 1000) {
      return new NextResponse(JSON.stringify({ error: 'Session expired' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Sliding window: update lastActiveTime
    const newPayload = { ...payload, lastActiveTime: now };
    const newToken = await createAdminToken(newPayload, SECRET);

    const isHttps =
      request.headers.get("x-forwarded-proto") === "https" ||
      request.nextUrl.protocol === "https:";

    const response = NextResponse.next();
    response.cookies.set('admin_session', newToken, {
      httpOnly: true,
      secure: isHttps,
      sameSite: 'lax',
      path: '/',
      maxAge: 15 * 60,
    });
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin', '/admin/:path*', '/api/admin/:path*'],
};
