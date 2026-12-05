import { createClient } from '@supabase/supabase-js'

export function createSupabaseForToken(token) {
  const { SUPABASE_URL, SUPABASE_ANON_KEY } = process.env

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error(
      'Supabase is not configured. Add the project URL and publishable key to .env.',
    )
  }

  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: {
      headers: { Authorization: `Bearer ${token}` },
    },
    auth: { persistSession: false },
  })
}
