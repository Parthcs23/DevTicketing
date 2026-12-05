import { Router } from 'express'
import { requireUser } from '../middleware/requireUser.js'

const router = Router()

const asyncRoute = handler => (request, response, next) => {
  Promise.resolve(handler(request, response, next)).catch(next)
}

router.use(requireUser)

router.get(
  '/',
  asyncRoute(async (request, response) => {
    const { status, priority, search } = request.query
    let query = request.db
      .from('tickets')
      .select('*')
      .order('created_at', { ascending: false })

    if (!request.isAdmin) {
      query = query.eq('user_id', request.user.id)
    }
    if (status && status !== 'all') query = query.eq('status', status)
    if (priority && priority !== 'all') query = query.eq('priority', priority)
    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`)
    }

    const { data, error } = await query
    if (error) return response.status(400).json({ error: error.message })
    return response.json(data)
  }),
)

router.post(
  '/',
  asyncRoute(async (request, response) => {
    const {
      title,
      description = '',
      priority = 'medium',
    } = request.body

    if (!title?.trim()) {
      return response.status(400).json({
        error: 'Add a title for this ticket.',
      })
    }

    const { data, error } = await request.db
      .from('tickets')
      .insert({
        title: title.trim(),
        description: description.trim(),
        priority,
        user_id: request.user.id,
      })
      .select()
      .single()

    if (error) return response.status(400).json({ error: error.message })
    return response.status(201).json(data)
  }),
)

router.patch(
  '/:id',
  asyncRoute(async (request, response) => {
    const { title, description, status, priority } = request.body
    const updates = {}

    if (typeof title === 'string' && title.trim()) updates.title = title.trim()
    if (typeof description === 'string') updates.description = description.trim()
    if (['open', 'in_progress', 'resolved'].includes(status)) {
      updates.status = status
    }
    if (['low', 'medium', 'high'].includes(priority)) {
      updates.priority = priority
    }

    if (!Object.keys(updates).length) {
      return response.status(400).json({ error: 'No valid ticket changes provided.' })
    }

    let query = request.db
      .from('tickets')
      .update(updates)
      .eq('id', request.params.id)

    if (!request.isAdmin) query = query.eq('user_id', request.user.id)

    const { data, error } = await query.select().single()
    if (error) return response.status(400).json({ error: error.message })
    return response.json(data)
  }),
)

router.delete(
  '/:id',
  asyncRoute(async (request, response) => {
    let query = request.db
      .from('tickets')
      .delete()
      .eq('id', request.params.id)

    if (!request.isAdmin) query = query.eq('user_id', request.user.id)

    const { error } = await query
    if (error) return response.status(400).json({ error: error.message })
    return response.status(204).end()
  }),
)

export default router
