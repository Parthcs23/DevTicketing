import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import { fileURLToPath } from 'node:url'
import ticketRoutes from './routes/tickets.js'
import authRoutes from './routes/auth.js'
import { requireUser } from './middleware/requireUser.js'

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) })

const app = express()
const port = process.env.PORT || 4000

app.use(cors())
app.use(express.json())

app.get('/api/health', (_request, response) => {
  response.json({ ok: true })
})

app.use('/api/auth', authRoutes)
app.get('/api/auth/me', requireUser, (request, response) => {
  response.json({ user: request.user, role: request.isAdmin ? 'admin' : 'user' })
})
app.use('/api/tickets', ticketRoutes)

app.use((error, _request, response, _next) => {
  console.error(error)
  response.status(500).json({
    error: error.message || 'Something went wrong.',
  })
})

app.listen(port, () => {
  console.log(`DevTicket API running on http://localhost:${port}`)
})
