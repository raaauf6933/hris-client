import { type ButtonHTMLAttributes, type ReactNode } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  children: ReactNode
}

const variantStyles = {
  primary:
    'bg-[#1677ff] text-white border border-[#1677ff] hover:bg-[#4096ff] hover:border-[#4096ff]',
  secondary:
    'bg-white text-[#262626] border border-[#d9d9d9] hover:text-[#1677ff] hover:border-[#1677ff]',
  danger:
    'bg-[#ff4d4f] text-white border border-[#ff4d4f] hover:bg-[#ff7875] hover:border-[#ff7875]',
  ghost:
    'bg-transparent text-[#262626] border border-transparent hover:bg-[#f5f5f5]',
}

const sizeStyles = {
  sm: 'px-3 py-1 text-[13px] h-7',
  md: 'px-4 py-1.5 text-[14px] h-8',
  lg: 'px-6 py-2 text-[15px] h-10',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-md font-normal transition-all duration-200
        disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none
        ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
