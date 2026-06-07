import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // IMPORTANT: Avoid writing any logic between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very hard to debug
  // issues with cross-browser cookies.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (
    !user &&
    request.nextUrl.pathname.startsWith('/account')
  ) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    // append original url so we can redirect back after login
    url.searchParams.set('redirect_to', request.nextUrl.pathname)
    return NextResponse.redirect(url)
  }

  // Redirect logged in users away from auth pages
  if (
    user && 
    (request.nextUrl.pathname.startsWith('/login') || request.nextUrl.pathname.startsWith('/signup'))
  ) {
     const url = request.nextUrl.clone()
     const redirect_to = request.nextUrl.searchParams.get('redirect_to') || '/account'
     url.pathname = redirect_to
     url.searchParams.delete('redirect_to')
     return NextResponse.redirect(url)
  }

  // Admin Route Protection
  if (request.nextUrl.pathname.startsWith('/admin')) {
    if (!user) {
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      url.searchParams.set('redirect_to', request.nextUrl.pathname)
      return NextResponse.redirect(url)
    }

    // We must fetch the user role. Since middleware runs on edge, querying Supabase directly:
    const { data: profile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    const role = profile?.role || 'customer'

    if (role === 'customer') {
      const url = request.nextUrl.clone()
      url.pathname = '/account' // Redirect customers trying to hit /admin back to their account dashboard
      return NextResponse.redirect(url)
    }

    // Protect Super Admin routes
    const superAdminRoutes = ['/admin/coupons', '/admin/settings', '/admin/users']
    const isSuperAdminRoute = superAdminRoutes.some(route => request.nextUrl.pathname.startsWith(route))
    
    if (isSuperAdminRoute && role !== 'admin') {
      const url = request.nextUrl.clone()
      url.pathname = '/admin' // Send staff back to admin root
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}
