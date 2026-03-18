# ● PULSE — The AI IDE that beats Cursor

> Voice-native · Real-time collab · Smarter context · Runs everywhere

PULSE is a full-stack AI coding environment that runs in the **browser**, as a **VS Code extension**, and as a native **desktop app** — all from a single React codebase.

---

## Architecture

```
pulse/
├── packages/
│   ├── web/          → React + Vite — the core IDE UI (runs in all 3 platforms)
│   ├── ui/           → Shared component library (@pulse/ui)
│   ├── server/       → Node.js + Express + Socket.io — AI streaming + collab
│   ├── electron/     → Electron shell — wraps web app for desktop
│   └── vscode-ext/   → VS Code extension — embeds web app in a webview panel
├── .github/
│   └── workflows/    → CI/CD (lint → typecheck → build → release)
└── scripts/          → Dev utilities
```

## Tech Stack

| Layer | Tech |
|---|---|
| UI | React 18, TypeScript 5.4, Vite, Tailwind |
| State | Zustand + Immer |
| Editor | CodeMirror 6 (Phase 1) |
| AI | Anthropic Claude API (streaming SSE) |
| Collab | Socket.io + Yjs CRDT (Phase 3) |
| Voice | Whisper STT + Web Speech API (Phase 2) |
| Desktop | Electron + electron-builder |
| Extension | VS Code Extension API + Webview |
| Server | Express + TypeScript |
| CI/CD | GitHub Actions |
| Package manager | pnpm workspaces |

---

## Getting Started

### Prerequisites
- Node.js ≥ 20
- pnpm ≥ 9 (`npm i -g pnpm`)
- An Anthropic API key from [console.anthropic.com](https://console.anthropic.com)

### 1. Install dependencies
```bash
pnpm install
```

### 2. Set up environment
```bash
cp .env.example .env.local
# Edit .env.local and add your ANTHROPIC_API_KEY
```

### 3. Run in browser (development)
```bash
# Terminal 1 — AI server
pnpm --filter @pulse/server dev

# Terminal 2 — Web app
pnpm --filter @pulse/web dev
```
Open [http://localhost:5173](http://localhost:5173)

### 4. Run as desktop app
```bash
pnpm --filter @pulse/electron dev
```

### 5. VS Code extension (dev mode)
```bash
cd packages/vscode-ext
pnpm dev
# Then press F5 in VS Code to launch Extension Development Host
```

---

## Build Phases

| Phase | Status | Description |
|---|---|---|
| **0** | ✅ Done | Monorepo, TypeScript, shared UI, CI/CD |
| **1** | 🔨 Next | Core web IDE — editor, file tree, AI chat |
| **2** | ⏳ | AI backend streaming + voice pipeline |
| **3** | ⏳ | Real-time collab (WebSocket + Yjs) |
| **4** | ⏳ | Electron desktop app |
| **5** | ⏳ | VS Code extension |
| **6** | ⏳ | Polish, tests, launch |

---

## Scripts

```bash
pnpm dev          # Run web app (browser)
pnpm dev:all      # Run all packages in parallel
pnpm build        # Build all packages
pnpm typecheck    # TypeScript check all packages
pnpm lint         # ESLint all packages
pnpm format       # Prettier format all files
pnpm clean        # Remove all build artifacts
```

---

## License

MIT © PULSE
