import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { TOTAL_TASKS } from './goalsData'

interface GoalsState {
  checked: Record<string, boolean>
  toggle: (id: string) => void
  reset: () => void
  completedCount: () => number
  progressPct: () => number
  isPhaseComplete: (taskIds: string[]) => boolean
}

export const useGoalsStore = create<GoalsState>()(
  persist(
    (set, get) => ({
      checked: {},

      toggle: (id) =>
        set((s) => ({ checked: { ...s.checked, [id]: !s.checked[id] } })),

      reset: () => set({ checked: {} }),

      completedCount: () => Object.values(get().checked).filter(Boolean).length,

      progressPct: () => {
        const done = Object.values(get().checked).filter(Boolean).length
        return TOTAL_TASKS > 0 ? Math.round((done / TOTAL_TASKS) * 100) : 0
      },

      isPhaseComplete: (taskIds) => taskIds.every((id) => !!get().checked[id]),
    }),
    { name: 'pulse-goals' }
  )
)
