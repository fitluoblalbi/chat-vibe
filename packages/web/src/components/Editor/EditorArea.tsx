import React, { useEffect, useRef, useCallback } from 'react'
import { EditorState } from '@codemirror/state'
import { EditorView, keymap, lineNumbers, drawSelection, highlightActiveLine, highlightActiveLineGutter, dropCursor } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { javascript } from '@codemirror/lang-javascript'
import { python } from '@codemirror/lang-python'
import { css } from '@codemirror/lang-css'
import { html } from '@codemirror/lang-html'
import { json } from '@codemirror/lang-json'
import { markdown } from '@codemirror/lang-markdown'
import { rust } from '@codemirror/lang-rust'
import { autocompletion, closeBrackets } from '@codemirror/autocomplete'
import { bracketMatching, foldGutter, indentOnInput, syntaxHighlighting, defaultHighlightStyle } from '@codemirror/language'
import { search } from '@codemirror/search'
import { useAppStore } from '../../store/appStore'
import { pulseTheme } from './pulseTheme'

interface EditorAreaProps {
  hidden?: boolean
}

export function EditorArea({ hidden }: EditorAreaProps) {
  const { openTabs, activeTabId, closeTab, setActiveTab, markDirty } = useAppStore()
  const activeTab = openTabs.find((t) => t.id === activeTabId)

  if (hidden) return null

  return (
    <div className="editor-area">
      {/* Tab bar */}
      <div className="editor-tabs">
        {openTabs.map((tab) => (
          <div
            key={tab.id}
            className={`editor-tab ${activeTabId === tab.id ? 'editor-tab--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <LangDot lang={tab.language} />
            <span className="editor-tab__name">{tab.name}</span>
            {tab.isDirty && <span className="editor-tab__dirty" />}
            <button
              className="editor-tab__close"
              onClick={(e) => { e.stopPropagation(); closeTab(tab.id) }}
            >✕</button>
          </div>
        ))}
        {openTabs.length === 0 && (
          <div className="editor-tabs__empty">
            Open a file from the sidebar
          </div>
        )}
      </div>

      {/* Editor */}
      {activeTab ? (
        <CodeEditor
          key={activeTab.id}
          content={activeTab.content}
          language={activeTab.language}
          onChange={(content) => markDirty(activeTab.id, content)}
        />
      ) : (
        <WelcomeScreen />
      )}
    </div>
  )
}

function LangDot({ lang }: { lang: string }) {
  const colors: Record<string, string> = {
    tsx: '#61dafb', ts: '#3178c6', js: '#f7df1e', jsx: '#61dafb',
    json: '#f5d76e', css: '#c07ef5', html: '#e34c26', md: '#9395b0',
    py: '#3572a5', rs: '#ce422b', env: '#f5a157',
  }
  return (
    <span style={{
      width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
      background: colors[lang] ?? 'var(--text-2)',
      display: 'inline-block',
    }} />
  )
}

function getLanguageExtension(lang: string) {
  switch (lang) {
    case 'ts': case 'tsx': return javascript({ typescript: true, jsx: lang === 'tsx' })
    case 'js': case 'jsx': return javascript({ jsx: lang === 'jsx' })
    case 'py': return python()
    case 'css': return css()
    case 'html': return html()
    case 'json': return json()
    case 'md': return markdown()
    case 'rs': return rust()
    default: return javascript()
  }
}

function CodeEditor({
  content,
  language,
  onChange,
}: {
  content: string
  language: string
  onChange: (val: string) => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)

  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  useEffect(() => {
    if (!containerRef.current) return

    const updateListener = EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        onChangeRef.current(update.state.doc.toString())
      }
    })

    const state = EditorState.create({
      doc: content,
      extensions: [
        // Core
        history(),
        lineNumbers(),
        foldGutter(),
        drawSelection(),
        dropCursor(),
        highlightActiveLine(),
        highlightActiveLineGutter(),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        autocompletion(),
        search({ top: true }),
        syntaxHighlighting(defaultHighlightStyle, { fallback: true }),

        // Language
        getLanguageExtension(language),

        // Keymaps
        keymap.of([
          ...defaultKeymap,
          ...historyKeymap,
          indentWithTab,
        ]),

        // Theme
        pulseTheme,

        // Change listener
        updateListener,

        // Editor config
        EditorState.tabSize.of(2),
        EditorView.lineWrapping,
      ],
    })

    const view = new EditorView({ state, parent: containerRef.current })
    viewRef.current = view

    return () => { view.destroy(); viewRef.current = null }
  }, [language]) // re-create when language changes

  return <div ref={containerRef} className="codemirror-host" />
}

function WelcomeScreen() {
  return (
    <div className="editor-welcome">
      <div className="editor-welcome__content">
        <span className="pulse-dot" style={{ width: 14, height: 14 }} />
        <h2 className="editor-welcome__title">PULSE</h2>
        <p className="editor-welcome__sub">Open a file from the sidebar to start editing</p>
        <div className="editor-welcome__shortcuts">
          <Shortcut keys="⌘ P" label="Quick open file" />
          <Shortcut keys="⌘ ⇧ A" label="Open AI panel" />
          <Shortcut keys="⌘ `" label="Toggle terminal" />
          <Shortcut keys="⌘ ⇧ V" label="Voice input" />
        </div>
      </div>
    </div>
  )
}

function Shortcut({ keys, label }: { keys: string; label: string }) {
  return (
    <div className="editor-welcome__shortcut">
      <kbd>{keys}</kbd>
      <span>{label}</span>
    </div>
  )
}
