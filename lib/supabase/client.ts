import { createBrowserClient } from '@supabase/ssr'

// Browser-side Supabase client. Safe to call repeatedly (it is a singleton in the browser).
export const createClient = () =>
  createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
