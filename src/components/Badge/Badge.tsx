import type { ReactNode } from 'react'

interface BadgeProps {
  children: ReactNode
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'processing'
  size?: 'sm' | 'md'
  className?: string
}

const variantStyles = {
  default: 'bg-[#fafafa] text-[#595959] border-[#d9d9d9]',
  success: 'bg-[#f6ffed] text-[#389e0d] border-[#b7eb8f]',
  warning: 'bg-[#fffbe6] text-[#d48806] border-[#ffe58f]',
  danger: 'bg-[#fff2f0] text-[#cf1322] border-[#ffccc7]',
  info: 'bg-[#e6f4ff] text-[#0958d9] border-[#91caff]',
  processing: 'bg-[#e6f4ff] text-[#1677ff] border-[#91caff]',
}

const sizeStyles = {
  sm: 'px-1.5 py-0 text-[11px]',
  md: 'px-2 py-0.5 text-[12px]',
}

export default function Badge({ children, variant = 'default', size = 'md', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center font-medium rounded-sm border ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {children}
    </span>
  )
}
