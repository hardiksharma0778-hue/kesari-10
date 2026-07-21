'use client'
import { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'green'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}

const variants = {
  primary:   'bg-orange-500 hover:bg-orange-600 text-white border-transparent shadow-sm',
  secondary: 'bg-gray-800 hover:bg-gray-900 text-white border-transparent',
  outline:   'bg-white hover:bg-gray-50 text-gray-700 border-gray-200 hover:border-orange-300',
  ghost:     'bg-transparent hover:bg-gray-100 text-gray-600 border-transparent',
  danger:    'bg-red-600 hover:bg-red-700 text-white border-transparent',
  green:     'bg-green-600 hover:bg-green-700 text-white border-transparent',
}
const sizes = {
  sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'px-4 py-2 text-sm rounded-lg gap-2',
  lg: 'px-6 py-3 text-base rounded-xl gap-2',
}

export default function Button({ variant = 'primary', size = 'md', loading, disabled, children, className, ...props }: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center font-semibold border transition-all disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant], sizes[size], className
      )}
      {...props}
    >
      {loading && <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin flex-shrink-0"/>}
      {children}
    </button>
  )
}
