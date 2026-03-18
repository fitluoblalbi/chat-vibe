import React, { useState } from 'react'
import { useAppStore } from '../../store/appStore'
import type { FileTab } from '../../store/appStore'

interface TreeNode {
  id: string
  name: string
  path: string
  type: 'file' | 'folder'
  language?: string
  gitStatus?: 'M' | 'A' | 'D' | '?'
  children?: TreeNode[]
}

// Demo tree — Phase 4 (Electron) replaces this with real fs.readdir
const DEMO_TREE: TreeNode[] = [
  {
    id: 'src', name: 'src', path: '/src', type: 'folder', children: [
      { id: 'main',    name: 'main.tsx',   path: '/src/main.tsx',   type: 'file', language: 'tsx', gitStatus: 'M' },
      { id: 'app',     name: 'App.tsx',    path: '/src/App.tsx',    type: 'file', language: 'tsx', gitStatus: 'M' },
      {
        id: 'components', name: 'components', path: '/src/components', type: 'folder', children: [
          { id: 'editor',   name: 'Editor.tsx',   path: '/src/components/Editor.tsx',   type: 'file', language: 'tsx' },
          { id: 'chat',     name: 'ChatPanel.tsx', path: '/src/components/ChatPanel.tsx', type: 'file', language: 'tsx', gitStatus: 'A' },
          { id: 'filetree', name: 'FileTree.tsx',  path: '/src/components/FileTree.tsx',  type: 'file', language: 'tsx' },
        ],
      },
      {
        id: 'hooks', name: 'hooks', path: '/src/hooks', type: 'folder', children: [
          { id: 'useai',    name: 'useAIStream.ts', path: '/src/hooks/useAIStream.ts', type: 'file', language: 'ts' },
          { id: 'useelec',  name: 'useElectron.ts', path: '/src/hooks/useElectron.ts', type: 'file', language: 'ts' },
        ],
      },
      {
        id: 'store', name: 'store', path: '/src/store', type: 'folder', children: [
          { id: 'appstore', name: 'appStore.ts', path: '/src/store/appStore.ts', type: 'file', language: 'ts', gitStatus: 'M' },
        ],
      },
    ],
  },
  { id: 'pkg',    name: 'package.json', path: '/package.json', type: 'file', language: 'json' },
  { id: 'tsconf', name: 'tsconfig.json', path: '/tsconfig.json', type: 'file', language: 'json' },
  { id: 'env',    name: '.env.local',    path: '/.env.local',    type: 'file', language: 'env', gitStatus: '?' },
  { id: 'readme', name: 'README.md',     path: '/README.md',     type: 'file', language: 'md' },
]

const LANG_COLORS: Record<string, string> = {
  tsx: '#61dafb', ts: '#3178c6', js: '#f7df1e', jsx: '#61dafb',
  json: '#f5d76e', css: '#c07ef5', html: '#e34c26', md: '#9395b0',
  py: '#3572a5', rs: '#ce422b', go: '#00add8', env: '#f5a157',
}

const GIT_COLORS: Record<string, string> = {
  M: 'var(--accent-3)', A: 'var(--accent-2)', D: 'var(--red)', '?': 'var(--text-2)',
}

export function Sidebar() {
  const [expanded, setExpanded] = useState<Set<string>>(new Set(['src', 'components']))
  const { openTab } = useAppStore()

  const toggle = (id: string) =>
    setExpanded((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })

  const openFile = (node: TreeNode) => {
    if (node.type !== 'file') return
    const tab: Omit<FileTab, 'isDirty'> = {
      id: node.id,
      path: node.path,
      name: node.name,
      language: node.language ?? 'text',
      content: DEMO_CONTENT[node.id] ?? `// ${node.name}\n`,
    }
    openTab(tab)
  }

  return (
    <div className="sidebar">
      <div className="sidebar__header">
        <span>PULSE</span>
        <button className="sidebar__icon-btn" title="New file">+</button>
      </div>

      <div className="sidebar__tree">
        {DEMO_TREE.map((node) => (
          <TreeItem
            key={node.id}
            node={node}
            depth={0}
            expanded={expanded}
            onToggle={toggle}
            onOpen={openFile}
          />
        ))}
      </div>

      {/* Git status footer */}
      <div className="sidebar__git">
        <span className="sidebar__git-dot" />
        <span>main</span>
        <span style={{ marginLeft: 'auto' }}>
          <span style={{ color: GIT_COLORS.M }}>M</span> 3&nbsp;
          <span style={{ color: GIT_COLORS.A }}>A</span> 1
        </span>
      </div>
    </div>
  )
}

function TreeItem({
  node, depth, expanded, onToggle, onOpen,
}: {
  node: TreeNode
  depth: number
  expanded: Set<string>
  onToggle: (id: string) => void
  onOpen: (node: TreeNode) => void
}) {
  const isOpen = expanded.has(node.id)
  const color = node.language ? LANG_COLORS[node.language] ?? 'var(--text-1)' : 'var(--blue)'

  return (
    <>
      <div
        className={`tree-item ${node.type === 'folder' ? 'tree-item--folder' : ''}`}
        style={{ paddingLeft: 14 + depth * 14 }}
        onClick={() => node.type === 'folder' ? onToggle(node.id) : onOpen(node)}
      >
        <span className="tree-item__chevron">
          {node.type === 'folder' ? (isOpen ? '▾' : '▸') : ''}
        </span>
        <span className="tree-item__icon" style={{ color }}>
          {node.type === 'folder' ? '📁' : '◻'}
        </span>
        <span className="tree-item__name">{node.name}</span>
        {node.gitStatus && (
          <span className="tree-item__git" style={{ color: GIT_COLORS[node.gitStatus] }}>
            {node.gitStatus}
          </span>
        )}
      </div>

      {node.type === 'folder' && isOpen && node.children?.map((child) => (
        <TreeItem
          key={child.id}
          node={child}
          depth={depth + 1}
          expanded={expanded}
          onToggle={onToggle}
          onOpen={onOpen}
        />
      ))}
    </>
  )
}

// Demo file contents shown in editor
const DEMO_CONTENT: Record<string, string> = {
  main: `import React from 'react'\nimport ReactDOM from 'react-dom/client'\nimport App from './App'\nimport './styles/globals.css'\n\nReactDOM.createRoot(document.getElementById('root')!).render(\n  <React.StrictMode>\n    <App />\n  </React.StrictMode>\n)\n`,
  app: `import React from 'react'\nimport { useAppStore } from './store/appStore'\n\nexport default function App() {\n  const { theme } = useAppStore()\n\n  return (\n    <div data-theme={theme} className="pulse-root">\n      {/* PULSE IDE Shell */}\n    </div>\n  )\n}\n`,
  useai: `import { useState, useCallback } from 'react'\n\nexport function useAIStream() {\n  const [isStreaming, setStreaming] = useState(false)\n\n  const send = useCallback(async (message: string) => {\n    setStreaming(true)\n    // Stream from /api/chat/stream\n    setStreaming(false)\n  }, [])\n\n  return { isStreaming, send }\n}\n`,
  appstore: `import { create } from 'zustand'\nimport { immer } from 'zustand/middleware/immer'\n\nexport const useAppStore = create(immer((set) => ({\n  theme: 'dark',\n  openTabs: [],\n  activeTabId: null,\n  // ... full store\n})))\n`,
}
