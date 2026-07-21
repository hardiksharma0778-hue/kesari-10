import { SelectHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  hint?: string
}

export default function Select({ label, hint, className, children, ...props }: SelectProps) {
  return (
    <div>
      {label && <label className="block text-xs font-semibold text-gray-600 mb-1.5">{label}</label>}
      <select
        className={cn(
          'w-full px-3 py-2.5 border border-[#E0D8CE] rounded-lg text-sm bg-white outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all',
          className
        )}
        {...props}
      >
        {children}
      </select>
      {hint && <p className="text-[11px] text-gray-400 mt-1">{hint}</p>}
    </div>
  )
}
