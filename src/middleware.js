import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

export async function middleware(request) {
  if (request.nextUrl.pathname.startsWith('/admin')) {
    const token=request.cookies.get('elora_session')?.value;
    if(!token)return NextResponse.redirect(new URL('/login?next=/admin',request.url));
    try {
      const secret=new TextEncoder().encode(process.env.AUTH_SECRET||'development-only-secret-change-before-production');
      const {payload}=await jwtVerify(token,secret);
      if(!['SUPER_ADMIN','ADMIN','STORE_MANAGER'].includes(payload.role))return NextResponse.redirect(new URL('/login?next=/admin',request.url));
    } catch {
      return NextResponse.redirect(new URL('/login?next=/admin',request.url));
    }
  }
  return NextResponse.next();
}

export const config = { matcher: ['/admin/:path*'] };
