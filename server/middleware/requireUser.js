import { createSupabaseForToken } from '../lib/supabase.js'

export async function requireUser(request, response, next) {
  try {
    const token = request.headers.authorization?.replace(/^Bearer\s+/i, '')

    if (!token) {
      return response.status(401).json({
        error: 'Please sign in to continue.',
      })
    }

    const client = createSupabaseForToken(token)
    const { data, error } = await client.auth.getUser(token)

    if (error || !data.user) {
      console.error(
        'Session validation failed:',
        error?.message || 'Supabase returned no user',
      )
      return response.status(401).json({
        error: 'Your session has expired. Please sign in again.',
      })
    }

    const { data: profile, error: profileError } = await client
      .from('users')
      .select('role')
      .eq('id', data.user.id)
      .maybeSingle()

    if (profileError) throw profileError

    request.db = client
    request.user = data.user
    request.isAdmin = profile?.role === 'admin'

    return next()
  } catch (error) {
    return next(error)
  }
}
