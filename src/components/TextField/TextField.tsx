import { type InputHTMLAttributes, forwardRef } from 'react'

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  ({ label, error, className = '', id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-[13px] text-[#262626]">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`px-3 py-1.5 rounded-md border border-[#d9d9d9] text-sm text-[#262626] placeholder-[#bfbfbf]
            outline-none transition-all duration-200
            hover:border-[#4096ff]
            focus:border-[#1677ff] focus:shadow-[0_0_0_2px_rgba(22,119,255,0.1)]
            disabled:bg-[#f5f5f5] disabled:cursor-not-allowed disabled:text-[#bfbfbf]
            ${error ? 'border-[#ff4d4f] hover:border-[#ff4d4f] focus:border-[#ff4d4f] focus:shadow-[0_0_0_2px_rgba(255,77,79,0.1)]' : ''}
            ${className}`}
          {...props}
        />
        {error && <p className="text-xs text-[#ff4d4f]">{error}</p>}
      </div>
    )
  }
)

TextField.displayName = 'TextField'

export default TextField
