import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { persist } from 'zustand/middleware'

export type Theme = 'dark' | 'light' | 'system'
export type AIMode = 'ask' | 'edit' | 'agent'
export type PanelLayout = 'default' | 'zen' | 'wide'

export interface FileTab {
  id: string
  path: string
  name: string
  language: string
  isDirty: boolean
  content: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  codeBlocks?: Array<{ lang: string; code: string }>
}

export interface AppState {
  // UI
  theme: Theme
  layout: PanelLayout
  sidebarWidth: number
  aiPanelWidth: number
  isSidebarOpen: boolean
  isAIPanelOpen: boolean

  // Editor
  openTabs: FileTab[]
  activeTabId: string | null

  // AI
  aiMode: AIMode
  chatMessages: ChatMessage[]
  isAIThinking: boolean
  contextPills: string[]

  // Collab
  isCollabActive: boolean
  roomId: string | null

  // Voice
  isVoiceActive: boolean

  // Actions
  setTheme: (theme: Theme) => void
  setAIMode: (mode: AIMode) => void
  openTab: (file: Omit<FileTab, 'isDirty'>) => void
  closeTab: (id: string) => void
  setActiveTab: (id: string) => void
  markDirty: (id: string, content: string) => void
  addMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => void
  setAIThinking: (thinking: boolean) => void
  addContextPill: (label: string) => void
  removeContextPill: (label: string) => void
  toggleSidebar: () => void
  toggleAIPanel: () => void
  toggleVoice: () => void
}

export const useAppStore = create<AppState>()(
  persist(
    immer((set) => ({
      // Defaults
      theme: 'dark',
      layout: 'default',
      sidebarWidth: 220,
      aiPanelWidth: 320,
      isSidebarOpen: true,
      isAIPanelOpen: true,

      openTabs: [],
      activeTabId: null,

      aiMode: 'ask',
      chatMessages: [],
      isAIThinking: false,
      contextPills: [],

      isCollabActive: false,
      roomId: null,

      isVoiceActive: false,

      // Actions
      setTheme: (theme) => set((s) => { s.theme = theme }),

      setAIMode: (mode) => set((s) => { s.aiMode = mode }),

      openTab: (file) =>
        set((s) => {
          const exists = s.openTabs.find((t) => t.id === file.id)
          if (!exists) {
            s.openTabs.push({ ...file, isDirty: false })
          }
          s.activeTabId = file.id
        }),

      closeTab: (id) =>
        set((s) => {
          s.openTabs = s.openTabs.filter((t) => t.id !== id)
          if (s.activeTabId === id) {
            s.activeTabId = s.openTabs.at(-1)?.id ?? null
          }
        }),

      setActiveTab: (id) => set((s) => { s.activeTabId = id }),

      markDirty: (id, content) =>
        set((s) => {
          const tab = s.openTabs.find((t) => t.id === id)
          if (tab) {
            tab.isDirty = true
            tab.content = content
          }
        }),

      addMessage: (msg) =>
        set((s) => {
          s.chatMessages.push({
            ...msg,
            id: crypto.randomUUID(),
            timestamp: Date.now(),
          })
        }),

      setAIThinking: (thinking) => set((s) => { s.isAIThinking = thinking }),

      addContextPill: (label) =>
        set((s) => {
          if (!s.contextPills.includes(label)) s.contextPills.push(label)
        }),

      removeContextPill: (label) =>
        set((s) => {
          s.contextPills = s.contextPills.filter((p) => p !== label)
        }),

      toggleSidebar: () => set((s) => { s.isSidebarOpen = !s.isSidebarOpen }),

      toggleAIPanel: () => set((s) => { s.isAIPanelOpen = !s.isAIPanelOpen }),

      toggleVoice: () => set((s) => { s.isVoiceActive = !s.isVoiceActive }),
    })),
    {
      name: 'pulse-app-state',
      partialize: (s) => ({
        theme: s.theme,
        layout: s.layout,
        sidebarWidth: s.sidebarWidth,
        aiPanelWidth: s.aiPanelWidth,
        aiMode: s.aiMode,
      }),
    }
  )
)
