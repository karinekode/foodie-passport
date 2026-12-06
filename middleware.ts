import { NextRequest, NextResponse } from 'next/server'

function unauthorized() {
  return new NextResponse('Authentication required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Foodie Passport"' },
  })
}

export function middleware(req: NextRequest) {
  const pass = process.env.SITE_PASSWORD

  if (!pass) {
    console.error('SITE_PASSWORD not set — refusing all requests')
    return unauthorized()
  }

  const auth = req.headers.get('authorization')
  if (auth?.startsWith('Basic ')) {
    const [, suppliedPass] = Buffer.from(auth.slice(6), 'base64').toString().split(':')
    if (suppliedPass === pass) {
      return NextResponse.next()
    }
  }

  return unauthorized()
}

export const config = {
  matcher: '/((?!_next/static|_next/image|favicon.ico|api/keepalive).*)',
}
