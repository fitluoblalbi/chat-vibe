import React from 'react'

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  active?: boolean
  size?: number
}

export function IconButton({ label, active = false, size = 28, children, className = '', ...props }: IconButtonProps) {
  return (
    <button
      aria-label={label}
      title={label}
      {...props}
      style={{ width: size, height: size, ...props.style }}
      className={[
        'flex items-center justify-center rounded-md transition-all duration-150',
        'border-none bg-transparent cursor-pointer',
        active
          ? 'bg-[rgba(124,110,245,0.15)] text-[var(--accent)]'
          : 'text-[var(--text-2)] hover:bg-[var(--bg-3)] hover:text-[var(--text-0)]',
        className,
      ].join(' ')}
    >
      {children}
    </button>
  )
}
