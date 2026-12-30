import { NextResponse, type NextRequest } from 'next/server';

type Role = 'admin' | 'teacher' | 'student';

const PUBLIC_ONLY_PATHS = ['/', '/login', '/student-join', '/signup', '/student-access'];

const TEACHER_ONLY_PREFIXES = ['/classrooms', '/review'];

const PROTECTED_PREFIXES = [
  '/admin',
  '/dashboard',
  '/classrooms',
  '/assignments',
  '/due-soon',
  '/write',
  '/ai-hints',
  '/progress',
  '/gdpr',
  '/review',
  '/student',
];

function decodeJwtPayload(token: string): { role?: string; exp?: number } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const json = atob(padded);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function getSessionFromRequest(request: NextRequest): {
  authenticated: boolean;
  role: Role | null;
  expired: boolean;
} {
  const token = request.cookies.get('mesophia_token')?.value;
  if (token) {
    const payload = decodeJwtPayload(token);
    if (payload) {
      if (payload.exp && payload.exp * 1000 <= Date.now()) {
        return { authenticated: false, role: null, expired: true };
      }
      if (payload.role === 'admin' || payload.role === 'teacher' || payload.role === 'student') {
        return { authenticated: true, role: payload.role, expired: false };
      }
    }
    return { authenticated: false, role: null, expired: true };
  }

  const sessionFlag = request.cookies.get('mesophia_session')?.value;
  const roleCookie = request.cookies.get('mesophia_role')?.value;
  if (
    sessionFlag === '1' &&
    (roleCookie === 'admin' || roleCookie === 'teacher' || roleCookie === 'student')
  ) {
    return { authenticated: true, role: roleCookie, expired: false };
  }

  return { authenticated: false, role: null, expired: false };
}

function getHomeForRole(role: Role): string {
  return role === 'admin' ? '/admin' : '/dashboard';
}

function redirectWithCleanup(url: URL, expired: boolean) {
  const res = NextResponse.redirect(url);
  if (expired) {
    res.cookies.delete('mesophia_token');
    res.cookies.delete('mesophia_role');
    res.cookies.delete('mesophia_session');
  }
  return res;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const { authenticated, role, expired } = getSessionFromRequest(request);

  const isPublicOnly = PUBLIC_ONLY_PATHS.includes(pathname);
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  // 1. Authenticated users cannot visit public-only routes (/, /login, /student-join, etc.)
  if (isPublicOnly) {
    if (authenticated && role) {
      return NextResponse.redirect(new URL(getHomeForRole(role), request.url));
    }
    if (pathname === '/signup') {
      return redirectWithCleanup(new URL('/login', request.url), expired);
    }
    if (pathname === '/student-access') {
      return redirectWithCleanup(new URL('/student-join', request.url), expired);
    }
    if (expired) {
      const res = NextResponse.next();
      res.cookies.delete('mesophia_token');
      res.cookies.delete('mesophia_role');
      res.cookies.delete('mesophia_session');
      return res;
    }
    return NextResponse.next();
  }

  // 2. Unauthenticated users cannot access any protected route
  if (isProtected && (!authenticated || !role)) {
    return redirectWithCleanup(new URL('/login', request.url), expired);
  }

  // 3. Strict role-based authorization on protected routes
  if (authenticated && role) {
    if (isAdminRoute && role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    if (!isAdminRoute && isProtected && role === 'admin') {
      return NextResponse.redirect(new URL('/admin', request.url));
    }

    if (
      role === 'student' &&
      (TEACHER_ONLY_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`)) ||
        pathname === '/student' ||
        pathname.startsWith('/student/'))
    ) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|icon.svg|images/|api/).*)',
  ],
};
