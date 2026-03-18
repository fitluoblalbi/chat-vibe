export interface Task {
  id: string
  name: string
  desc: string
  tags: string[]
}

export interface Phase {
  id: string
  label: string
  title: string
  color: 'accent' | 'green' | 'orange' | 'red' | 'neutral'
  tasks: Task[]
}

export const ARCH_CARDS = [
  { icon: '🌐', name: 'Web App',           detail: 'React + Vite · runs in any browser · PWA-ready · core UI for all platforms' },
  { icon: '🖥',  name: 'Electron Shell',   detail: 'Wraps the web app · native file system · desktop menus · auto-updater' },
  { icon: '🧩', name: 'VS Code Extension', detail: 'Webview panel · same React app embedded · talks to VS Code API for files' },
  { icon: '⚡', name: 'AI Backend',        detail: 'Node.js + Express · streams Claude API · manages context windows per session' },
  { icon: '🔴', name: 'Collab Server',     detail: 'WebSocket + Socket.io · CRDT sync · presence · shared AI sessions' },
  { icon: '🎙', name: 'Voice Pipeline',    detail: 'Whisper STT → LLM → TTS · real-time streaming · wake-word detection' },
]

export const PHASES: Phase[] = [
  {
    id: 'p0', label: 'PHASE 0', title: 'Foundation & Monorepo Setup', color: 'accent',
    tasks: [
      { id: 't00', name: 'Init monorepo with pnpm workspaces', desc: 'packages/web, electron, vscode-ext, server — all sharing one node_modules', tags: ['TypeScript', 'Infra'] },
      { id: 't01', name: 'Scaffold React + Vite web app', desc: 'Base IDE UI shell — the widget we built is the design target. Tailwind + CSS vars system.', tags: ['React', 'UI'] },
      { id: 't02', name: 'Set up shared component library', desc: 'packages/ui — Editor, FileTree, ChatPanel, AvatarBar as importable components', tags: ['React', 'TypeScript'] },
      { id: 't03', name: 'Configure TypeScript project references', desc: 'Strict mode, path aliases, shared tsconfig.base.json across all packages', tags: ['TypeScript', 'Infra'] },
      { id: 't04', name: 'Set up CI/CD pipeline (GitHub Actions)', desc: 'Lint → test → build → publish on every PR. Separate jobs per package.', tags: ['Infra'] },
    ],
  },
  {
    id: 'p1', label: 'PHASE 1', title: 'Core Web IDE', color: 'green',
    tasks: [
      { id: 't10', name: 'Integrate CodeMirror 6 editor', desc: 'Syntax highlighting for TS/JS/Python/Rust/Go. Line numbers, minimap, bracket matching, multi-cursor.', tags: ['TypeScript', 'UI'] },
      { id: 't11', name: 'Build file tree component', desc: 'Virtual file system in-browser. Create, rename, delete, drag-to-move. Git status indicators.', tags: ['React', 'TypeScript'] },
      { id: 't12', name: 'Tab management system', desc: 'Multi-tab editor with unsaved indicators, drag-to-reorder, keyboard shortcuts.', tags: ['React', 'UI'] },
      { id: 't13', name: 'AI chat panel — streaming responses', desc: 'Connect to backend · stream tokens in real-time · code blocks with copy/apply · message history', tags: ['AI', 'React'] },
      { id: 't14', name: 'Inline AI suggestions (ghost text)', desc: 'Debounced completions as you type · Tab to accept · Escape to dismiss · context-aware', tags: ['AI', 'TypeScript'] },
      { id: 't15', name: 'Context pill system', desc: 'Auto-detect open files, folders, git branch as AI context. User can add/remove pills.', tags: ['AI', 'UI'] },
      { id: 't16', name: 'Diff view + Apply to file', desc: 'When AI suggests code changes, show a side-by-side diff. One-click apply patches the file.', tags: ['React', 'UI', 'AI'] },
    ],
  },
  {
    id: 'p2', label: 'PHASE 2', title: 'AI Backend & Voice Pipeline', color: 'orange',
    tasks: [
      { id: 't20', name: 'Node.js AI server with streaming', desc: 'POST /chat streams Claude API responses via SSE. Manages per-session context windows.', tags: ['TypeScript', 'AI', 'Infra'] },
      { id: 't21', name: 'Smart context assembly', desc: 'Server reads repo structure, git diff, open files → assembles optimal prompt within token limits.', tags: ['AI', 'TypeScript'] },
      { id: 't22', name: 'Voice STT — Whisper integration', desc: 'Browser MediaStream API → WAV chunks → Whisper API → transcript → inject into chat input', tags: ['Voice', 'AI'] },
      { id: 't23', name: 'Wake-word detection', desc: '"Hey Pulse" activates mic without clicking. Runs client-side via TensorFlow.js keyword spotting.', tags: ['Voice', 'TypeScript'] },
      { id: 't24', name: 'TTS response readback', desc: 'Option for AI to read its response aloud. Streams ElevenLabs or Web Speech API.', tags: ['Voice', 'AI'] },
      { id: 't25', name: 'AI modes — Ask / Edit / Agent', desc: 'Ask: conversational. Edit: inline diff. Agent: autonomous multi-step file ops with approval gates.', tags: ['AI', 'React'] },
    ],
  },
  {
    id: 'p3', label: 'PHASE 3', title: 'Real-Time Collab', color: 'red',
    tasks: [
      { id: 't30', name: 'WebSocket collab server', desc: 'Socket.io server. Rooms per project. Broadcasts presence — cursor position, active file, selection.', tags: ['WebSocket', 'Infra'] },
      { id: 't31', name: 'CRDT-based document sync', desc: 'Yjs for conflict-free merges. Multiple people can edit same file simultaneously.', tags: ['WebSocket', 'TypeScript'] },
      { id: 't32', name: 'Presence avatars + live cursors', desc: "Show teammates' colored cursors in the editor in real-time. Avatars in AI panel.", tags: ['WebSocket', 'UI'] },
      { id: 't33', name: 'Shared AI sessions', desc: 'Team can see AI conversation in real-time. Anyone can send a message. Responses visible to all.', tags: ['WebSocket', 'AI'] },
      { id: 't34', name: 'Collab auth & room permissions', desc: 'Owner, editor, viewer roles. Invite via link. Room passwords. JWT-based session tokens.', tags: ['WebSocket', 'Infra'] },
    ],
  },
  {
    id: 'p4', label: 'PHASE 4', title: 'Electron Desktop App', color: 'neutral',
    tasks: [
      { id: 't40', name: 'Electron shell scaffold', desc: 'electron-builder config. Main process + renderer (loads the web app). IPC bridge for native APIs.', tags: ['Electron', 'TypeScript'] },
      { id: 't41', name: 'Native file system access', desc: 'IPC calls to read/write real files. Open folder dialog. Watch for external changes.', tags: ['Electron', 'TypeScript'] },
      { id: 't42', name: 'Native terminal integration', desc: 'Embedded xterm.js terminal. Spawns real shell processes via node-pty. Ctrl+` to toggle.', tags: ['Electron', 'UI'] },
      { id: 't43', name: 'Auto-updater', desc: 'electron-updater checks GitHub releases. Silent download, prompt to install. Mac/Win/Linux.', tags: ['Electron', 'Infra'] },
      { id: 't44', name: 'Native menus & OS integration', desc: 'File, Edit, View menus. Dock badge. System tray. Deep link protocol (pulse://).', tags: ['Electron', 'UI'] },
      { id: 't45', name: 'Offline mode + local LLM option', desc: 'Cache recent files. Queue AI requests. Optional: route to local Ollama for fully offline usage.', tags: ['Electron', 'AI'] },
    ],
  },
  {
    id: 'p5', label: 'PHASE 5', title: 'VS Code Extension', color: 'neutral',
    tasks: [
      { id: 't50', name: 'VS Code extension scaffold', desc: 'vsce init, package.json contributes, activation events. Extension host + webview panel.', tags: ['VS Code', 'TypeScript'] },
      { id: 't51', name: 'Webview panel loads web app', desc: 'Embed the same React app in a VS Code webview. postMessage bridge for VS Code API calls.', tags: ['VS Code', 'React'] },
      { id: 't52', name: 'File system bridge', desc: 'Extension host reads workspace files via vscode.workspace API. Passes to webview. Writes back on apply.', tags: ['VS Code', 'TypeScript'] },
      { id: 't53', name: 'Editor context sync', desc: 'Active file, selection, cursor position sent to AI panel automatically. Bi-directional.', tags: ['VS Code', 'AI'] },
      { id: 't54', name: 'Publish to VS Code Marketplace', desc: 'vsce package + publish. Publisher account. Extension README. Screenshots + demo GIF.', tags: ['VS Code', 'Infra'] },
    ],
  },
  {
    id: 'p6', label: 'PHASE 6', title: 'Polish, Testing & Launch', color: 'neutral',
    tasks: [
      { id: 't60', name: 'Settings & preferences system', desc: 'Theme, font size, AI model, voice toggle, keybindings. Persisted to localStorage.', tags: ['React', 'UI'] },
      { id: 't61', name: 'Keyboard shortcut system', desc: 'Full hotkey map. Ctrl+K command palette. Ctrl+Shift+P for AI. Ctrl+` terminal. Rebindable.', tags: ['TypeScript', 'UI'] },
      { id: 't62', name: 'Error boundaries + crash recovery', desc: 'React error boundaries. Auto-save editor state. Restore on reload. Sentry integration.', tags: ['React', 'Infra'] },
      { id: 't63', name: 'End-to-end tests', desc: 'Playwright for web. Spectron for Electron. Test: open file, AI chat, apply diff, collab session.', tags: ['Infra', 'TypeScript'] },
      { id: 't64', name: 'Landing page (pulse.dev)', desc: 'Hero with live demo embed. Feature breakdown. Pricing (free + pro). Waitlist form.', tags: ['React', 'UI'] },
      { id: 't65', name: 'Documentation site', desc: 'How to install, AI modes guide, collab guide, voice commands reference, API docs.', tags: ['Infra'] },
      { id: 't66', name: 'Public beta launch 🚀', desc: 'Ship to Product Hunt. Post on Twitter/X. Submit to Hacker News. Email the waitlist.', tags: ['Launch'] },
    ],
  },
]

export const ALL_TASKS = PHASES.flatMap((p) => p.tasks)
export const TOTAL_TASKS = ALL_TASKS.length
