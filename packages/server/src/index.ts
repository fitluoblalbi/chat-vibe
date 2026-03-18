import './env.js'
import express from 'express'
import { createServer } from 'http'
import { Server as SocketIOServer } from 'socket.io'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'

import { chatRouter } from './routes/chat.js'
import { authRouter } from './routes/auth.js'
import { registerCollabHandlers } from './services/collab.js'
import { errorHandler } from './middleware/errorHandler.js'
import { requestLogger } from './middleware/requestLogger.js'

const PORT = process.env.PORT ?? 3001
const ALLOWED_ORIGINS = [
  process.env.CLIENT_URL ?? 'http://localhost:5173',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]

const app = express()
const httpServer = createServer(app)

const io = new SocketIOServer(httpServer, {
  cors: { origin: ALLOWED_ORIGINS, methods: ['GET', 'POST'], credentials: true },
  transports: ['websocket', 'polling'],
})

app.use(helmet({ contentSecurityPolicy: false }))
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || ALLOWED_ORIGINS.includes(origin)) return cb(null, true)
    cb(new Error(`CORS blocked: ${origin}`))
  },
  credentials: true,
}))
app.use(express.json({ limit: '2mb' }))
app.use(requestLogger)

app.use('/api', rateLimit({
  windowMs: 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
}))

app.use('/api/chat', chatRouter)
app.use('/api/auth', authRouter)

app.get('/api/health', (_req, res) => {
  const key   = process.env.GEMINI_API_KEY ?? ''
  const model = process.env.GROK_MODEL ?? 'grok-beta'
  res.json({
    status:    'ok',
    version:   '0.1.0',
    provider:  'gemini',
    model,
    grokKey: key ? `${key.slice(0, 8)}... (${key.length} chars)` : 'MISSING',
  })
})

registerCollabHandlers(io)
app.use(errorHandler)

httpServer.listen(PORT, () => {
  const key = process.env.GROK_API_KEY ?? ''
  console.log(`\n  ● PULSE server  http://localhost:${PORT}`)
  console.log(`  ● Grok key:     ${key ? `✓ loaded — starts with ${key.slice(0, 6)}` : '✗ MISSING'}`)
  console.log(`  ● Model:        ${process.env.GROK_MODEL ?? 'grok-beta (default)'}`)
  console.log(`  ● WebSocket:    ready`)
  console.log(`  ● Env:          ${process.env.NODE_ENV ?? 'development'}\n`)

  if (!key) {
    console.error('  ✗ ERROR: GROK_API_KEY is not set!')
    console.error('  → Get your key at: https://console.x.ai')
    console.error('  → Add to pulse/.env.local: GROK_API_KEY=xai-...\n')
  }
})

export { io }
