import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/lib/types'

// Server-side Supabase client (Route Handlers, Server Actions, Server Components).
// Note: with Cache Components on, anything that calls this reads cookies(), so the
// calling component must sit behind a <Suspense> boundary.
export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (list) => {
          try {
            list.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Called from a Server Component, which cannot set cookies. Safe to
            // ignore: proxy.ts refreshes the session cookies on every request.
          }
        },
      },
    }
  )
}
