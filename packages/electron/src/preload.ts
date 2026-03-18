/**
 * PULSE Electron Preload Script
 * Exposes a safe, typed API to the renderer (web app) via contextBridge.
 * No direct Node.js access in renderer — everything goes through here.
 */

import { contextBridge, ipcRenderer } from 'electron'

// ─── Type definitions exposed to renderer ───
export interface PulseElectronAPI {
  // File system
  openFolder: () => Promise<string | null>
  openFile: () => Promise<string | null>
  readFile: (path: string) => Promise<string>
  writeFile: (path: string, content: string) => Promise<void>
  readDir: (path: string) => Promise<DirEntry[]>
  watchFile: (path: string, cb: (event: string) => void) => () => void

  // App
  platform: NodeJS.Platform
  version: string
  onMenuAction: (action: MenuAction, cb: () => void) => () => void
  onUpdateAvailable: (cb: () => void) => void
  onUpdateDownloaded: (cb: () => void) => void
  installUpdate: () => void
}

export interface DirEntry {
  name: string
  path: string
  isDirectory: boolean
  ext: string
}

export type MenuAction =
  | 'menu:openFolder'
  | 'menu:openFile'
  | 'menu:save'
  | 'menu:toggleAI'
  | 'menu:toggleTerminal'

// ─── Expose to renderer as window.pulseElectron ───
contextBridge.exposeInMainWorld('pulseElectron', {
  // Dialogs
  openFolder: () => ipcRenderer.invoke('dialog:openFolder'),
  openFile: () => ipcRenderer.invoke('dialog:openFile'),

  // File I/O — Phase 4 implements these handlers in main.ts
  readFile: (path: string) => ipcRenderer.invoke('fs:readFile', path),
  writeFile: (path: string, content: string) => ipcRenderer.invoke('fs:writeFile', path, content),
  readDir: (path: string) => ipcRenderer.invoke('fs:readDir', path),

  // File watcher
  watchFile: (path: string, cb: (event: string) => void) => {
    const channel = `fs:watch:${path}`
    const listener = (_: Electron.IpcRendererEvent, event: string) => cb(event)
    ipcRenderer.on(channel, listener)
    ipcRenderer.invoke('fs:watch', path)
    // Returns cleanup function
    return () => {
      ipcRenderer.removeListener(channel, listener)
      ipcRenderer.invoke('fs:unwatch', path)
    }
  },

  // App info
  platform: process.platform,
  version: process.env.npm_package_version ?? '0.1.0',

  // Menu actions from main process → renderer
  onMenuAction: (action: MenuAction, cb: () => void) => {
    ipcRenderer.on(action, cb)
    return () => ipcRenderer.removeListener(action, cb)
  },

  // Auto-updater events
  onUpdateAvailable: (cb: () => void) => ipcRenderer.on('update:available', cb),
  onUpdateDownloaded: (cb: () => void) => ipcRenderer.on('update:downloaded', cb),
  installUpdate: () => ipcRenderer.invoke('update:install'),
} satisfies PulseElectronAPI)
