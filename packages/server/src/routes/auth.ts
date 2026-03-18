import { Router } from 'express'
import { z } from 'zod'
import crypto from 'crypto'

export const authRouter = Router()

// Phase 3 will add real JWT + OAuth — this is the scaffold
const sessions = new Map<string, { userId: string; createdAt: number }>()

const GuestSchema = z.object({ displayName: z.string().min(1).max(32) })

// POST /api/auth/guest — create an anonymous session for collab
authRouter.post('/guest', (req, res) => {
  const parsed = GuestSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Display name required' })
    return
  }

  const token = crypto.randomBytes(32).toString('hex')
  const userId = crypto.randomUUID()
  sessions.set(token, { userId, createdAt: Date.now() })

  res.json({ token, userId, displayName: parsed.data.displayName })
})

// GET /api/auth/me — validate token
authRouter.get('/me', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token || !sessions.has(token)) {
    res.status(401).json({ error: 'Unauthorized' })
    return
  }
  res.json({ userId: sessions.get(token)!.userId })
})
