import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip static assets, favicon, Next.js internals, and Auth callback routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname.includes('.') || // matches favicon.ico, images, etc.
    pathname.startsWith('/api/auth')
  ) {
    return NextResponse.next();
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  // Verify that env variables are defined before initializing
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    // If credentials are not loaded yet (e.g. during build), bypass proxy checks
    return NextResponse.next();
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isPublicRoute =
    pathname === '/login' ||
    pathname === '/register' ||
    pathname === '/forgot-password' ||
    pathname === '/reset-password';
  const isPendingRoute = pathname === '/pending-approval';

  // 1. Unauthenticated Route Access
  if (!user) {
    if (isPublicRoute) {
      return supabaseResponse;
    }
    // Redirect unauthenticated requests to login
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Authenticated Route Access: Retrieve User Profile
  try {
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('user_type, status')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      // Profile not found, log out to clear bad state
      await supabase.auth.signOut();
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('error', 'no_profile');
      return NextResponse.redirect(loginUrl);
    }

    const { user_type, status } = profile;

    // A. Account is Disabled
    if (status === 'disabled') {
      await supabase.auth.signOut();
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('error', 'disabled');
      return NextResponse.redirect(loginUrl);
    }

    // B. Account is in pending Approval state ('request')
    if (status === 'request') {
      if (!isPendingRoute) {
        const pendingUrl = new URL('/pending-approval', request.url);
        return NextResponse.redirect(pendingUrl);
      }
      return supabaseResponse;
    }

    // C. Approved User Type Access Rules
    if (status === 'approved') {
      // Prevent approved users from seeing the registration pending screen
      if (isPendingRoute) {
        const redirectPath = user_type === 'customer' ? '/customer/products' : '/admin/dashboard';
        return NextResponse.redirect(new URL(redirectPath, request.url));
      }

      // Customer Role Boundaries
      if (user_type === 'customer') {
        if (pathname.startsWith('/admin') || pathname === '/' || isPublicRoute) {
          const customerProductsUrl = new URL('/customer/products', request.url);
          return NextResponse.redirect(customerProductsUrl);
        }
      }

      // Internal User Boundaries (Admin & Salesperson)
      if (user_type === 'admin' || user_type === 'salesperson') {
        // Salesperson cannot access internal user management
        if (user_type === 'salesperson' && pathname.startsWith('/admin/users')) {
          const adminDashboardUrl = new URL('/admin/dashboard', request.url);
          return NextResponse.redirect(adminDashboardUrl);
        }

        // Prevent admin/salesperson from accessing customer pages
        if (pathname.startsWith('/customer') || pathname === '/' || isPublicRoute) {
          const adminDashboardUrl = new URL('/admin/dashboard', request.url);
          return NextResponse.redirect(adminDashboardUrl);
        }
      }
    }
  } catch (err) {
    // If the database is not ready or has connection issues, bypass block to allow initial setups
    console.error('Proxy database query error:', err);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api/auth (handled inside route configurations)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
