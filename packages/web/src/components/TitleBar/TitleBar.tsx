import React from 'react'
import { useAppStore } from '../../store/appStore'

export function TitleBar() {
  const { openTabs, activeTabId, closeTab, setActiveTab } = useAppStore()

  return (
    <div className="titlebar">
      {/* Logo */}
      <div className="titlebar__logo">
        <span className="pulse-dot" style={{ width: 8, height: 8 }} />
        <span className="titlebar__logo-text">PULSE</span>
      </div>

      {/* Tabs */}
      <div className="titlebar__tabs">
        {openTabs.map((tab) => (
          <div
            key={tab.id}
            className={`titlebar__tab ${activeTabId === tab.id ? 'titlebar__tab--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="titlebar__tab-lang" data-lang={tab.language} />
            <span className="titlebar__tab-name">{tab.name}</span>
            {tab.isDirty && <span className="titlebar__tab-dirty" title="Unsaved changes" />}
            <button
              className="titlebar__tab-close"
              onClick={(e) => { e.stopPropagation(); closeTab(tab.id) }}
              title="Close"
            >✕</button>
          </div>
        ))}

        {openTabs.length === 0 && (
          <div className="titlebar__tab titlebar__tab--empty">
            <span style={{ color: 'var(--text-2)', fontSize: 11 }}>No files open</span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="titlebar__actions">
        <TitleBarBtn title="Search (⌘F)" icon="⌕" />
        <TitleBarBtn title="Command Palette (⌘P)" icon="⌘" />
        <TitleBarBtn title="Settings" icon="⚙" />
      </div>
    </div>
  )
}

function TitleBarBtn({ title, icon }: { title: string; icon: string }) {
  return (
    <button className="titlebar__icon-btn" title={title}>
      {icon}
    </button>
  )
}
