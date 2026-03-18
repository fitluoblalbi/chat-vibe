import React from 'react'
import { useAppStore } from '../../store/appStore'

export function StatusBar() {
  const { openTabs, activeTabId, aiMode, isCollabActive } = useAppStore()
  const activeTab = openTabs.find((t) => t.id === activeTabId)

  return (
    <div className="status-bar">
      <StatusItem>⎇ main</StatusItem>
      <StatusItem warn>✗ 0 errors</StatusItem>
      <StatusItem>⚠ 0 warnings</StatusItem>

      <div style={{ flex: 1 }} />

      {activeTab && (
        <>
          <StatusItem>{activeTab.language.toUpperCase()}</StatusItem>
          <StatusItem>UTF-8</StatusItem>
          <StatusItem>Spaces: 2</StatusItem>
        </>
      )}
      <StatusItem>
        <span style={{ opacity: 0.7 }}>AI:</span> {aiMode}
      </StatusItem>
      {isCollabActive && <StatusItem>⋮⋮ collab</StatusItem>}
      <StatusItem>PULSE 0.1.0</StatusItem>
    </div>
  )
}

function StatusItem({ children, warn }: { children: React.ReactNode; warn?: boolean }) {
  return (
    <span className="status-bar__item" style={warn ? { opacity: 0.7 } : undefined}>
      {children}
    </span>
  )
}
