import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

// Check if Supabase environment variables are available
export const isSupabaseConfigured =
  typeof process.env.NEXT_PUBLIC_SUPABASE_URL === "string" &&
  process.env.NEXT_PUBLIC_SUPABASE_URL.length > 0 &&
  typeof process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY === "string" &&
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.length > 0

export async function updateSession(request: NextRequest) {
  // If Supabase is not configured, just continue without auth
  if (!isSupabaseConfigured) {
    return NextResponse.next({
      request,
    })
  }

  const res = NextResponse.next()

  // Create a Supabase client configured to use cookies
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            res.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  // Check if this is an auth callback
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get("code")

  if (code) {
    // Exchange the code for a session
    const result = await supabase.auth.exchangeCodeForSession(code)
    try {
      const user = result.data?.user
      if (user?.email) {
        await supabase
          .from("admin_users")
          .upsert(
            {
              email: user.email as string,
              user_id: user.id,
              name: (user.user_metadata as any)?.name ?? null,
              role: "admin",
              is_active: true,
            },
            { onConflict: "email" }
          )
      }
    } catch (e) {
      console.warn("admin_users upsert in middleware failed:", e)
    }
    // Redirect to dashboard after successful auth
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  // Refresh session if expired - required for Server Components
  const {
    data: { session },
  } = await supabase.auth.getSession()

  // Ensure logged-in user exists in admin_users using verified user info
  const { data: userData } = await supabase.auth.getUser()
  const verifiedUser = userData?.user
  if (verifiedUser?.email) {
    try {
      await supabase
        .from("admin_users")
        .upsert(
          {
            email: verifiedUser.email as string,
            user_id: verifiedUser.id,
            name: (verifiedUser.user_metadata as any)?.name ?? null,
            role: "admin",
            is_active: true,
          },
          { onConflict: "email" }
        )
    } catch (e) {
      console.warn("admin_users upsert (verified user) in middleware failed:", e)
    }
  }

  // Protected routes - redirect to login if not authenticated
  const isAuthRoute =
    request.nextUrl.pathname.startsWith("/auth/login") ||
    request.nextUrl.pathname.startsWith("/auth/sign-up") ||
    request.nextUrl.pathname === "/auth/callback"

  const isPublicRoute = request.nextUrl.pathname === "/"

  if (!isAuthRoute && !isPublicRoute) {
    if (!session) {
      const redirectUrl = new URL("/auth/login", request.url)
      return NextResponse.redirect(redirectUrl)
    }
  }

  return res
}
