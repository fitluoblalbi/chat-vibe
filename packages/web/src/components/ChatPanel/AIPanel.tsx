import React, { useState, useRef, useEffect, useCallback } from 'react'
import { useAppStore } from '../../store/appStore'
import type { AIMode, ChatMessage } from '../../store/appStore'

export function AIPanel() {
  const {
    aiMode, setAIMode,
    chatMessages, isAIThinking,
    contextPills, addContextPill, removeContextPill,
    isVoiceActive, toggleVoice,
    addMessage, setAIThinking,
  } = useAppStore()

  const [input, setInput] = useState('')
  const [streamingText, setStreamingText] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages, streamingText, isAIThinking])

  const handleSend = useCallback(async () => {
    const text = input.trim()
    if (!text || isAIThinking) return
    setInput('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'

    addMessage({ role: 'user', content: text })
    setAIThinking(true)
    setStreamingText('')

    try {
      const res = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            ...chatMessages.map((m) => ({ role: m.role, content: m.content })),
            { role: 'user', content: text },
          ],
          context: { mode: aiMode },
        }),
      })

      if (!res.ok || !res.body) throw new Error(`Server error ${res.status}`)

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let full = ''
      let buf = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buf += decoder.decode(value, { stream: true })
        const lines = buf.split('\n')
        buf = lines.pop() ?? ''
        for (const line of lines) {
          const t = line.trim()
          if (!t.startsWith('data: ')) continue
          const json = t.slice(6).trim()
          if (!json) continue
          try {
            const data = JSON.parse(json) as { text?: string; done?: boolean; error?: string }
            if (data.error) throw new Error(data.error)
            if ((data as {ping?:boolean}).ping) continue  // server keepalive
            if (data.text) { full += data.text; setStreamingText(full) }
            if (data.done) {
              addMessage({ role: 'assistant', content: full })
              setStreamingText('')
              full = ''
            }
          } catch (e) { /* skip malformed */ }
        }
      }
      // Commit anything remaining if server didn't send done event
      if (full.trim()) {
        addMessage({ role: 'assistant', content: full })
        setStreamingText('')
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'error'
      console.warn('[PULSE] stream error, demo mode:', msg)
      await simulateResponse(text, addMessage, setStreamingText)
    } finally {
      setAIThinking(false)
      setStreamingText('')
    }
  }, [input, isAIThinking, chatMessages, aiMode, addMessage, setAIThinking])

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
  }

  const autoResize = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value)
    e.target.style.height = 'auto'
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
  }

  return (
    <div className="ai-panel">
      {/* Header */}
      <div className="ai-panel__header">
        <div className="ai-panel__title">
          <span className="ai-panel__pulse" />
          Pulse AI
        </div>
        <div className="ai-panel__modes">
          {(['ask', 'edit', 'agent'] as AIMode[]).map((m) => (
            <button
              key={m}
              className={`ai-mode-btn ${aiMode === m ? 'ai-mode-btn--active' : ''}`}
              onClick={() => setAIMode(m)}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Context pills */}
      <div className="ai-panel__context">
        {contextPills.map((pill) => (
          <span key={pill} className="ctx-pill">
            📄 {pill}
            <button onClick={() => removeContextPill(pill)}>✕</button>
          </span>
        ))}
        <button className="ctx-add" onClick={() => addContextPill('newFile.ts')}>
          + context
        </button>
      </div>

      {/* Messages */}
      <div className="ai-panel__messages">
        {chatMessages.length === 0 && <EmptyState mode={aiMode} />}

        {chatMessages.map((msg) => (
          <MessageBubble key={msg.id} msg={msg} />
        ))}

        {isAIThinking && !streamingText && <ThinkingIndicator />}

        {streamingText && (
          <div className="ai-msg ai-msg--ai">
            <div className="ai-msg__from">
              <span className="ai-msg__dot ai-msg__dot--ai" /> Pulse AI
            </div>
            <div className="ai-msg__body">
              <StreamingText text={streamingText} />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Voice button */}
      <div className="ai-panel__voice">
        <button
          className={`voice-btn ${isVoiceActive ? 'voice-btn--recording' : ''}`}
          onClick={toggleVoice}
        >
          <span>🎙</span>
          {isVoiceActive ? (
            <VoiceWave />
          ) : (
            <span>Hold to speak</span>
          )}
          {isVoiceActive && <span style={{ marginLeft: 'auto', fontSize: 10 }}>Listening…</span>}
        </button>
      </div>

      {/* Input */}
      <div className="ai-panel__input-zone">
        <div className="ai-input-wrap">
          <textarea
            ref={textareaRef}
            className="ai-input"
            placeholder={`${aiMode === 'ask' ? 'Ask anything…' : aiMode === 'edit' ? 'Describe the edit…' : 'Describe the task…'}`}
            value={input}
            onChange={autoResize}
            onKeyDown={handleKey}
            rows={1}
          />
          <button
            className="ai-send-btn"
            onClick={handleSend}
            disabled={!input.trim() || isAIThinking}
          >↑</button>
        </div>
        <p className="ai-panel__hint">↵ send · ⇧↵ newline · ⌘⇧V voice</p>
      </div>
    </div>
  )
}

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === 'user'
  const parts = parseMessage(msg.content)

  return (
    <div className={`ai-msg ${isUser ? 'ai-msg--user' : 'ai-msg--ai'}`}>
      <div className="ai-msg__from">
        <span className={`ai-msg__dot ${isUser ? 'ai-msg__dot--user' : 'ai-msg__dot--ai'}`} />
        {isUser ? 'You' : 'Pulse AI'}
      </div>
      <div className="ai-msg__body">
        {parts.map((part, i) =>
          part.type === 'code' ? (
            <CodeBlock key={i} lang={part.lang ?? ''} code={part.content} />
          ) : (
            <p key={i} style={{ whiteSpace: 'pre-wrap' }}>{part.content}</p>
          )
        )}
      </div>
    </div>
  )
}

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <div className="ai-code-block">
      <div className="ai-code-block__header">
        <span>{lang || 'code'}</span>
        <div style={{ display: 'flex', gap: 6 }}>
          <button className="ai-code-block__btn" onClick={copy}>{copied ? '✓ copied' : 'copy'}</button>
          <button className="ai-code-block__btn ai-code-block__btn--apply">✓ apply</button>
        </div>
      </div>
      <pre className="ai-code-block__code">{code}</pre>
    </div>
  )
}

function StreamingText({ text }: { text: string }) {
  const parts = parseMessage(text)
  return (
    <>
      {parts.map((part, i) =>
        part.type === 'code' ? (
          <CodeBlock key={i} lang={part.lang ?? ''} code={part.content} />
        ) : (
          <p key={i} style={{ whiteSpace: 'pre-wrap' }}>{part.content}<span className="ai-cursor" /></p>
        )
      )}
    </>
  )
}

function ThinkingIndicator() {
  return (
    <div className="ai-msg ai-msg--ai">
      <div className="ai-msg__from">
        <span className="ai-msg__dot ai-msg__dot--ai" /> Pulse AI
      </div>
      <div className="ai-thinking">
        Analyzing your codebase
        <span className="ai-thinking__dots">
          <span /><span /><span />
        </span>
      </div>
    </div>
  )
}

function VoiceWave() {
  return (
    <span className="voice-wave">
      {[0,1,2,3,4].map((i) => <span key={i} style={{ animationDelay: `${i * 0.08}s` }} />)}
    </span>
  )
}

function EmptyState({ mode }: { mode: AIMode }) {
  const prompts: Record<AIMode, string[]> = {
    ask:   ['Explain how this function works', 'What does the error on line 24 mean?', 'How do I add authentication?'],
    edit:  ['Refactor this to use async/await', 'Add error handling to fetchUser', 'Extract this into a custom hook'],
    agent: ['Add a complete auth system', 'Migrate this file to TypeScript', 'Write tests for the API routes'],
  }
  return (
    <div className="ai-empty">
      <p className="ai-empty__label">Try asking:</p>
      {prompts[mode].map((p) => (
        <button key={p} className="ai-empty__prompt">{p}</button>
      ))}
    </div>
  )
}

// ─── Helpers ────────────────────────────────────────────────────

type MsgPart = { type: 'text' | 'code'; content: string; lang?: string }

function parseMessage(text: string): MsgPart[] {
  const parts: MsgPart[] = []
  const regex = /```(\w*)\n?([\s\S]*?)```/g
  let lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push({ type: 'text', content: text.slice(lastIndex, match.index) })
    parts.push({ type: 'code', lang: match[1], content: match[2].trim() })
    lastIndex = match.index + match[0].length
  }
  if (lastIndex < text.length) parts.push({ type: 'text', content: text.slice(lastIndex) })
  return parts.length ? parts : [{ type: 'text', content: text }]
}

// Demo response when server is not running
async function simulateResponse(
  prompt: string,
  addMessage: (m: { role: 'assistant'; content: string }) => void,
  setStreaming: (t: string) => void
) {
  const response = `I can see you're asking about: "${prompt}"

Here's what I'd suggest:

\`\`\`typescript
// PULSE AI suggestion
async function handleRequest(input: string) {
  try {
    const result = await processInput(input)
    return { success: true, data: result }
  } catch (error) {
    console.error('Failed:', error)
    throw new Error(\`Request failed: \${error}\`)
  }
}
\`\`\`

Start your server (\`pnpm --filter @pulse/server dev\`) to enable real AI responses via the Claude API.`

  let streamed = ''
  for (const char of response) {
    streamed += char
    setStreaming(streamed)
    await new Promise((r) => setTimeout(r, 8))
  }
  addMessage({ role: 'assistant', content: response })
}
