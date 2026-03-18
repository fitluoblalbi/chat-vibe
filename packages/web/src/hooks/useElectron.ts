/**
 * useElectron — detects if running inside the Electron shell.
 * Returns the native API if available, null if running in browser or VS Code.
 * This lets the same React code work across all three platforms.
 */

import type { PulseElectronAPI } from '../../electron/src/preload'

// Extend window type
declare global {
  interface Window {
    pulseElectron?: PulseElectronAPI
  }
}

export function isElectron(): boolean {
  return typeof window !== 'undefined' && !!window.pulseElectron
}

export function useElectron(): PulseElectronAPI | null {
  if (typeof window === 'undefined') return null
  return window.pulseElectron ?? null
}

export function usePlatform(): 'electron' | 'vscode' | 'web' {
  if (isElectron()) return 'electron'
  // VS Code injects a flag via the webview postMessage bridge
  if (typeof window !== 'undefined' && (window as Window & { __PULSE_VSCODE__?: boolean }).__PULSE_VSCODE__) return 'vscode'
  return 'web'
}
