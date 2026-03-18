import { Router, type Request, type Response } from 'express'
import OpenAI from 'openai'
import { z } from 'zod'

export const chatRouter = Router()

// Grok uses OpenAI-compatible API — just point baseURL at xAI
const client = new OpenAI({
  apiKey:  process.env.GROK_API_KEY ?? '',
  baseURL: 'https://api.x.ai/v1',
})

// Models: grok-beta, grok-2, grok-2-mini
const MODEL = process.env.GROK_MODEL ?? 'grok-beta'

const SYSTEM_PROMPT = `You are PULSE AI — an expert coding assistant embedded in the PULSE IDE.
You help developers write, refactor, debug, and understand code.

When in ASK mode: explain clearly, give examples, be concise.
When in EDIT mode: produce clean diffs or full file replacements. Always wrap code in triple backticks with the language tag.
When in AGENT mode: break tasks into steps, confirm before destructive operations.

You have access to the user's open files and project context — use them.
Always prefer the user's existing patterns and code style.
When suggesting code, make it production-ready, not toy examples.`

// ── Validation ────────────────────────────────────────────────
const ChatRequestSchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(['user', 'assistant']),
      content: z.string().min(1).max(100_000),
    })
  ).min(1).max(50),
  context: z.object({
    files: z.array(z.object({ path: z.string(), content: z.string() })).optional(),
    language: z.string().optional(),
    gitBranch: z.string().optional(),
    mode: z.enum(['ask', 'edit', 'agent']).default('ask'),
  }).optional(),
})

// Helper: write + flush one SSE line
function writeSSE(res: Response, data: object) {
  res.write(`data: ${JSON.stringify(data)}\n\n`)
  if (typeof (res as unknown as { flush?: () => void }).flush === 'function') {
    (res as unknown as { flush: () => void }).flush()
  }
}

// ── POST /api/chat/stream — SSE streaming ─────────────────────
chatRouter.post('/stream', async (req: Request, res: Response) => {
  const parsed = ChatRequestSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid request', details: parsed.error.flatten() })
    return
  }

  const { messages, context } = parsed.data

  // Inject file context into system prompt
  let contextBlock = ''
  if (context?.files?.length) {
    contextBlock = '\n\n<context>\n'
    for (const f of context.files) {
      contextBlock += `<file path="${f.path}">\n${f.content}\n</file>\n`
    }
    contextBlock += '</context>'
  }
  if (context?.mode) contextBlock += `\n\nCurrent mode: ${context.mode.toUpperCase()}`

  // SSE headers — disable all buffering
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache, no-transform')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('X-Accel-Buffering', 'no')
  res.flushHeaders()

  // Ping so client knows the connection is open
  writeSSE(res, { ping: true })

  try {
    const stream = await client.chat.completions.create({
      model: MODEL,
      stream: true,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT + contextBlock },
        ...messages.map(m => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        })),
      ],
    })

    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content
      if (text) writeSSE(res, { text })
      if (chunk.choices[0]?.finish_reason === 'stop') writeSSE(res, { done: true })
    }

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Grok request failed'
    console.error('[chat/stream] Grok error:', message)
    writeSSE(res, { error: message })
  } finally {
    res.end()
  }
})

// ── POST /api/chat — non-streaming fallback ───────────────────
chatRouter.post('/', async (req: Request, res: Response) => {
  const parsed = ChatRequestSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid request', details: parsed.error.flatten() })
    return
  }

  try {
    const { messages } = parsed.data
    const response = await client.chat.completions.create({
      model: MODEL,
      stream: false,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...messages.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })),
      ],
    })
    const text = response.choices[0]?.message?.content ?? ''
    res.json({ text })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Grok request failed'
    res.status(500).json({ error: message })
  }
})
