import { cn } from '@/lib/utils'

export function Card({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('bg-white/96 border border-[#E8E0D5] rounded-xl shadow-sm', className)} {...props}>{children}</div>
}
export function CardHeader({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-5 py-4 border-b border-[#EDE8E0] flex items-center justify-between', className)} {...props}>{children}</div>
}
export function CardTitle({ children, className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn('font-bold text-gray-800 text-[15px]', className)} {...props}>{children}</h3>
}
export function CardBody({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-5', className)} {...props}>{children}</div>
}
