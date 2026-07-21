interface AdminTopbarProps {
  title: string
  subtitle?: string
  action?: React.ReactNode
}

export default function AdminTopbar({ title, subtitle, action }: AdminTopbarProps) {
  return (
    <div className="bg-white border-b border-[#EDE8E0] px-7 py-4 flex items-center justify-between sticky top-0 z-30 shadow-sm">
      <div>
        <h1 className="text-xl font-black text-gray-800 leading-tight">{title}</h1>
        {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  )
}
