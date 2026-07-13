import { type SelectHTMLAttributes, forwardRef } from 'react'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  options: { value: string | number; label: string }[]
  placeholder?: string
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, options, placeholder, className = '', id, ...props }, ref) => {
    const selectId = id || label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={selectId} className="text-[13px] text-[#262626]">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          className={`px-3 py-1.5 rounded-md border border-[#d9d9d9] text-sm text-[#262626] bg-white
            outline-none transition-all duration-200
            hover:border-[#4096ff]
            focus:border-[#1677ff] focus:shadow-[0_0_0_2px_rgba(22,119,255,0.1)]
            disabled:bg-[#f5f5f5] disabled:cursor-not-allowed disabled:text-[#bfbfbf]
            ${error ? 'border-[#ff4d4f] focus:border-[#ff4d4f] focus:shadow-[0_0_0_2px_rgba(255,77,79,0.1)]' : ''}
            ${className}`}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        {error && <p className="text-xs text-[#ff4d4f]">{error}</p>}
      </div>
    )
  }
)

Select.displayName = 'Select'

export default Select
