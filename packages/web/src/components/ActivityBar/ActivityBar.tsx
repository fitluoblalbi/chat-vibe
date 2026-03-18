import React from 'react'
import { useAppStore } from '../../store/appStore'
import { useGoalsStore } from '../Goals/useGoalsStore'

export type ActivityView = 'files' | 'search' | 'git' | 'goals' | 'extensions'

interface ActivityBarProps {
  activeView: ActivityView
  onViewChange: (v: ActivityView) => void
}

const ITEMS: { id: ActivityView; icon: string; label: string }[] = [
  { id: 'files',      icon: '▤',  label: 'Explorer' },
  { id: 'search',     icon: '⌕',  label: 'Search' },
  { id: 'git',        icon: '⎇',  label: 'Source Control' },
  { id: 'goals',      icon: '◎',  label: 'Build Goals & Roadmap' },
  { id: 'extensions', icon: '⊞',  label: 'Extensions' },
]

export function ActivityBar({ activeView, onViewChange }: ActivityBarProps) {
  const { toggleSidebar, isSidebarOpen } = useAppStore()

  const handleClick = (id: ActivityView) => {
    if (id === 'goals') {
      onViewChange(activeView === 'goals' ? 'files' : 'goals')
      return
    }
    if (activeView === id && isSidebarOpen) {
      toggleSidebar()
    } else {
      onViewChange(id)
      if (!isSidebarOpen) toggleSidebar()
    }
  }

  return (
    <div className="activity-bar">
      {ITEMS.map((item) => (
        <button
          key={item.id}
          className={`activity-bar__btn ${activeView === item.id ? 'activity-bar__btn--active' : ''}`}
          title={item.label}
          onClick={() => handleClick(item.id)}
        >
          {item.icon}
          {item.id === 'goals' && <GoalsBadge />}
        </button>
      ))}
      <div style={{ flex: 1 }} />
      <button className="activity-bar__btn" title="Diagnostics" style={{ position: 'relative' }}>
        ◈
        <span className="activity-bar__badge" />
      </button>
    </div>
  )
}

function GoalsBadge() {
  const pct = useGoalsStore((s) => s.progressPct())
  if (pct === 0) return null
  return (
    <span style={{
      position: 'absolute',
      bottom: 3,
      right: 3,
      fontSize: 7,
      fontFamily: 'var(--font-mono)',
      color: pct === 100 ? 'var(--accent-2)' : 'var(--accent)',
      lineHeight: 1,
      fontWeight: 700,
    }}>
      {pct}
    </span>
  )
}
