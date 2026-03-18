import React from 'react'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  isLoading?: boolean
}

const variantStyles: Record<NonNullable<ButtonProps['variant']>, string> = {
  default: 'border border-[var(--border-2)] text-[var(--text-1)] hover:bg-[var(--bg-3)] hover:text-[var(--text-0)]',
  primary: 'bg-[var(--accent)] text-white hover:opacity-90',
  ghost: 'text-[var(--text-1)] hover:bg-[var(--bg-3)] hover:text-[var(--text-0)]',
  danger: 'border border-[var(--border-2)] text-[var(--red)] hover:bg-[rgba(240,112,112,0.1)]',
}

const sizeStyles: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'px-2 py-1 text-[10px]',
  md: 'px-3 py-1.5 text-[11px]',
  lg: 'px-4 py-2 text-[13px]',
}

export function Button({
  variant = 'default',
  size = 'md',
  isLoading = false,
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || isLoading}
      className={[
        'inline-flex items-center gap-1.5 rounded font-mono transition-all duration-150',
        'disabled:opacity-40 disabled:cursor-not-allowed',
        'active:scale-[0.98]',
        variantStyles[variant],
        sizeStyles[size],
        className,
      ].join(' ')}
    >
      {isLoading ? <Dots /> : children}
    </button>
  )
}

function Dots() {
  return (
    <span className="flex gap-0.5">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1 h-1 rounded-full bg-current animate-bounce"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </span>
  )
}
