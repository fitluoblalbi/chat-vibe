import React, { useState } from 'react'

interface TooltipProps {
  content: string
  children: React.ReactNode
  side?: 'top' | 'right' | 'bottom' | 'left'
}

export function Tooltip({ content, children, side = 'right' }: TooltipProps) {
  const [visible, setVisible] = useState(false)

  const sideStyles: Record<NonNullable<TooltipProps['side']>, string> = {
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
    left:  'right-full top-1/2 -translate-y-1/2 mr-2',
    top:   'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom:'top-full left-1/2 -translate-x-1/2 mt-2',
  }

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && (
        <div
          className={[
            'absolute z-50 px-2 py-1 rounded text-[10px] font-mono whitespace-nowrap pointer-events-none',
            'bg-[var(--bg-4)] text-[var(--text-0)] border border-[var(--border-2)]',
            sideStyles[side],
          ].join(' ')}
        >
          {content}
        </div>
      )}
    </div>
  )
}
