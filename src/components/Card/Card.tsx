import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  title?: string
  extra?: ReactNode
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

const paddingStyles = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
}

export default function Card({ children, className = '', title, extra, padding = 'md' }: CardProps) {
  return (
    <div className={`bg-white rounded-lg border border-[#f0f0f0] ${paddingStyles[padding]} ${className}`}
      style={{ boxShadow: '0 1px 2px 0 rgba(0,0,0,0.03), 0 1px 6px -1px rgba(0,0,0,0.02), 0 2px 4px 0 rgba(0,0,0,0.02)' }}
    >
      {title && (
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-[#262626]">{title}</h3>
          {extra && <div>{extra}</div>}
        </div>
      )}
      {children}
    </div>
  )
}
