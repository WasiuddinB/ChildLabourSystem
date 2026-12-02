import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// Next.js 16 renamed "middleware" to "proxy". Same job: guard every route.
//
// This is an optimistic gate (redirect to /login), not the real lock. The real
// lock is Row Level Security in the database: `anon` has no policy anywhere, so
// nothing is readable without a valid login even if this file were bypassed.

function redirectTo(path: string, request: NextRequest, from: NextResponse) {
  const res = NextResponse.redirect(new URL(path, request.url))
  // Carry over any refreshed session cookies so a redirect never drops them.
  from.cookies.getAll().forEach((cookie) => res.cookies.set(cookie))
  return res
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          list.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // getClaims() verifies the session token and refreshes it when it is close to
  // expiring. With no session it returns null without any network call.
  const { data } = await supabase.auth.getClaims()
  const signedIn = Boolean(data?.claims)
  const isLogin = request.nextUrl.pathname.startsWith('/login')

  if (!signedIn && !isLogin) return redirectTo('/login', request, response)
  if (signedIn && isLogin) return redirectTo('/', request, response)

  response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  return response
}

export const config = {
  // Everything except Next internals, the favicon, and robots.txt (which must
  // stay reachable so crawlers read "Disallow: /" instead of a login redirect).
  matcher: ['/((?!_next/static|_next/image|favicon.ico|robots.txt).*)'],
}
