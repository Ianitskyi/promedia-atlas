import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  const path = request.nextUrl.pathname;
  // Атлас є лише uk, en і crh. Старі посилання на /de/, /pl/, /fr/, /ja/ ведемо на англійську версію.
  const other = path.match(/^\/(?:de|pl|fr|ja)(\/.*)?$/);
  if (other) {
    const target = new URL(request.url);
    target.pathname = '/en' + (other[1] || '').replace(/\/$/, '');
    return NextResponse.redirect(target, 301);
  }
  const locale = path === '/en' || path.startsWith('/en/')
    ? 'en'
    : path === '/crh' || path.startsWith('/crh/')
      ? 'crh'
      : 'uk';
  requestHeaders.set('x-promedia-locale', locale);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ['/((?!_next/|favicon\\.ico|favicon\\.png|robots\\.txt|sitemap\\.xml|data/|img/|js/).*)'],
};
