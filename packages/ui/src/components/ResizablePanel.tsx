import React, { useCallback, useEffect, useRef, useState } from 'react'

interface ResizablePanelProps {
  direction: 'horizontal' | 'vertical'
  initialSize: number
  minSize?: number
  maxSize?: number
  onResize?: (size: number) => void
  children: [React.ReactNode, React.ReactNode]
}

export function ResizablePanel({
  direction,
  initialSize,
  minSize = 100,
  maxSize = 800,
  onResize,
  children,
}: ResizablePanelProps) {
  const [size, setSize] = useState(initialSize)
  const isDragging = useRef(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    isDragging.current = true
    document.body.style.cursor = direction === 'horizontal' ? 'col-resize' : 'row-resize'
    document.body.style.userSelect = 'none'
  }, [direction])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current || !containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const newSize = direction === 'horizontal'
        ? e.clientX - rect.left
        : e.clientY - rect.top
      const clamped = Math.min(Math.max(newSize, minSize), maxSize)
      setSize(clamped)
      onResize?.(clamped)
    }

    const handleMouseUp = () => {
      isDragging.current = false
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [direction, minSize, maxSize, onResize])

  const isHorizontal = direction === 'horizontal'

  return (
    <div
      ref={containerRef}
      style={{ display: 'flex', flexDirection: isHorizontal ? 'row' : 'column', flex: 1, overflow: 'hidden' }}
    >
      <div style={isHorizontal ? { width: size, flexShrink: 0 } : { height: size, flexShrink: 0 }}>
        {children[0]}
      </div>

      {/* Drag handle */}
      <div
        onMouseDown={handleMouseDown}
        style={{
          width: isHorizontal ? '4px' : '100%',
          height: isHorizontal ? '100%' : '4px',
          background: 'transparent',
          cursor: isHorizontal ? 'col-resize' : 'row-resize',
          flexShrink: 0,
          transition: 'background 0.15s',
          zIndex: 10,
        }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'var(--accent)' }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'transparent' }}
      />

      <div style={{ flex: 1, overflow: 'hidden' }}>
        {children[1]}
      </div>
    </div>
  )
}
