/**
 * useAIStream — connects to /api/chat/stream and streams tokens in real-time.
 * Works via SSE (EventSource-style fetch with ReadableStream).
 */

import { useState, useCallback, useRef } from 'react'
import { useAppStore } from '../store/appStore'

interface UseAIStreamOptions {
  onToken?: (token: string) => void
  onDone?: (fullText: string) => void
  onError?: (error: string) => void
}

interface StreamState {
  isStreaming: boolean
  error: string | null
}

export function useAIStream(options: UseAIStreamOptions = {}) {
  const [state, setState] = useState<StreamState>({ isStreaming: false, error: null })
  const abortRef = useRef<AbortController | null>(null)

  const { chatMessages, contextPills, aiMode, addMessage, setAIThinking } = useAppStore()

  const send = useCallback(async (userMessage: string) => {
    if (!userMessage.trim() || state.isStreaming) return

    // Add user message to store
    addMessage({ role: 'user', content: userMessage })
    setAIThinking(true)
    setState({ isStreaming: true, error: null })

    // Abort any in-flight request
    abortRef.current?.abort()
    abortRef.current = new AbortController()

    let fullText = ''

    try {
      const res = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortRef.current.signal,
        body: JSON.stringify({
          messages: [
            ...chatMessages.map((m) => ({ role: m.role, content: m.content })),
            { role: 'user', content: userMessage },
          ],
          context: {
            mode: aiMode,
            files: contextPills.map((p) => ({ path: p, content: '' })),
          },
        }),
      })

      if (!res.ok) throw new Error(`Server error: ${res.status}`)
      if (!res.body) throw new Error('No response body')

      const reader = res.body.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        const lines = chunk.split('\n').filter((l) => l.startsWith('data: '))

        for (const line of lines) {
          try {
            const data = JSON.parse(line.slice(6)) as { text?: string; done?: boolean; error?: string }
            if (data.error) throw new Error(data.error)
            if (data.text) {
              fullText += data.text
              options.onToken?.(data.text)
            }
            if (data.done) {
              addMessage({ role: 'assistant', content: fullText })
              options.onDone?.(fullText)
            }
          } catch {
            // Ignore malformed chunks
          }
        }
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') return
      const message = err instanceof Error ? err.message : 'Stream failed'
      setState((s) => ({ ...s, error: message }))
      options.onError?.(message)
    } finally {
      setAIThinking(false)
      setState((s) => ({ ...s, isStreaming: false }))
    }
  }, [state.isStreaming, chatMessages, contextPills, aiMode, addMessage, setAIThinking, options])

  const abort = useCallback(() => {
    abortRef.current?.abort()
  }, [])

  return { ...state, send, abort }
}
