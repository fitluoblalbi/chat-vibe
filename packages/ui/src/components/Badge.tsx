import React from 'react'

export type BadgeVariant = 'accent' | 'green' | 'orange' | 'red' | 'neutral'

const styles: Record<BadgeVariant, string> = {
  accent: 'bg-[rgba(124,110,245,0.15)] text-[var(--accent)] border-[rgba(124,110,245,0.3)]',
  green:  'bg-[rgba(95,212,164,0.12)] text-[var(--accent-2)] border-[rgba(95,212,164,0.25)]',
  orange: 'bg-[rgba(245,161,87,0.12)] text-[var(--accent-3)] border-[rgba(245,161,87,0.25)]',
  red:    'bg-[rgba(240,112,112,0.12)] text-[var(--red)] border-[rgba(240,112,112,0.25)]',
  neutral:'bg-[var(--bg-3)] text-[var(--text-1)] border-[var(--border-2)]',
}

interface BadgeProps {
  variant?: BadgeVariant
  children: React.ReactNode
  className?: string
}

export function Badge({ variant = 'neutral', children, className = '' }: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold',
        'border tracking-wider font-mono uppercase',
        styles[variant],
        className,
      ].join(' ')}
    >
      {children}
    </span>
  )
}
