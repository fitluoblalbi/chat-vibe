import React, { useState } from 'react'
import { useAppStore } from './store/appStore'
import { TitleBar } from './components/TitleBar/TitleBar'
import { ActivityBar, type ActivityView } from './components/ActivityBar/ActivityBar'
import { Sidebar } from './components/FileTree/Sidebar'
import { EditorArea } from './components/Editor/EditorArea'
import { AIPanel } from './components/ChatPanel/AIPanel'
import { StatusBar } from './components/StatusBar/StatusBar'
import { GoalsPage } from './components/Goals/GoalsPage'
import { ResizablePanel } from './components/Layout/ResizablePanel'

export default function App() {
  const { theme, isSidebarOpen, isAIPanelOpen } = useAppStore()
  const [activeView, setActiveView] = useState<ActivityView>('files')

  const showGoals = activeView === 'goals'

  return (
    <div data-theme={theme} className="pulse-root">
      <TitleBar />

      <div className="pulse-main">
        <ActivityBar activeView={activeView} onViewChange={setActiveView} />

        {/* Goals page — full width, no sidebar/editor/AI panel */}
        {showGoals ? (
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <GoalsPage />
          </div>
        ) : (
          <>
            {/* Normal IDE layout */}
            <div className="pulse-center">
              {isSidebarOpen ? (
                <ResizablePanel
                  direction="horizontal"
                  initialSize={220}
                  minSize={140}
                  maxSize={480}
                  storageKey="pulse-sidebar-width"
                >
                  <Sidebar />
                  <EditorArea />
                </ResizablePanel>
              ) : (
                <EditorArea />
              )}
            </div>

            {isAIPanelOpen && (
              <div style={{ width: 320, flexShrink: 0, borderLeft: '1px solid var(--border)' }}>
                <AIPanel />
              </div>
            )}
          </>
        )}
      </div>

      <StatusBar />
    </div>
  )
}
