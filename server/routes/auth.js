import { Router } from 'express'
import { createSupabaseForToken, createSupabasePublic } from '../lib/supabase.js'

const router = Router()

router.post('/signup', async (request, response, next) => {
  try {
    const { email, password, name = '' } = request.body
    const supabase = createSupabasePublic()
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name.trim() } },
    })
    if (error) return response.status(400).json({ error: error.message })
    return response.status(201).json({
      user: data.user,
      access_token: data.session?.access_token || null,
      message: data.session ? null : 'Check your email to confirm your account before signing in.',
    })
  } catch (error) { return next(error) }
})

router.post('/login', async (request, response, next) => {
  try {
    const { email, password } = request.body
    const supabase = createSupabasePublic()
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return response.status(401).json({ error: error.message })
    const client = createSupabaseForToken(data.session.access_token)
    const { data: profile, error: profileError } = await client.from('users').select('role').eq('id', data.user.id).maybeSingle()
    if (profileError) return response.status(400).json({ error: profileError.message })
    return response.json({ user: data.user, role: profile?.role || 'user', access_token: data.session.access_token })
  } catch (error) { return next(error) }
})

export default router
