import { NextRequest, NextResponse } from 'next/server'

const protectedPaths = ['/admin/', '/student/']

function isTokenExpired(token: string): boolean {
  try {
    const payloadBase64 = token.split('.')[1]
    if (!payloadBase64) return true
    const payload = JSON.parse(atob(payloadBase64))
    return payload.exp * 1000 < Date.now()
  } catch {
    return true
  }
}

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isProtected = protectedPaths.some(p => pathname.startsWith(p))
  if (!isProtected) return NextResponse.next()

  const accessToken = request.cookies.get('sb-access-token')?.value

  if (!accessToken || isTokenExpired(accessToken)) {
    const loginUrl = new URL('/auth/login', request.url)
    loginUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/student/:path*'],
}
