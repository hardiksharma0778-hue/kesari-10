import { cn } from '@/lib/utils'

interface Props { children: React.ReactNode; variant?: 'saffron' | 'green' | 'navy' | 'gray' | 'red' | 'yellow'; className?: string }

const variants = {
  saffron: 'bg-orange-100 text-orange-800',
  green:   'bg-green-100 text-green-800',
  navy:    'bg-blue-100 text-blue-800',
  gray:    'bg-gray-100 text-gray-700',
  red:     'bg-red-100 text-red-800',
  yellow:  'bg-yellow-100 text-yellow-800',
}

export default function Badge({ children, variant = 'gray', className }: Props) {
  return <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold', variants[variant], className)}>{children}</span>
}
