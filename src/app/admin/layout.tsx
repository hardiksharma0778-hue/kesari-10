// @ts-nocheck
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { LayoutDashboard, FileText, Plus, FolderTree, Tags, Video, ImageIcon, Library, MessageCircle, Users, Zap, Settings, Shield, LogOut, ChevronRight, Megaphone } from 'lucide-react'

const NAV = [
  { section: 'मुख्य' },
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/moderation', label: 'Moderation', icon: Shield, badge: 'MOD' },
  { section: 'कंटेंट' },
  { href: '/admin/posts/create', label: 'Create Post', icon: Plus },
  { href: '/admin/posts', label: 'All Posts', icon: FileText },
  { href: '/admin/categories', label: 'Categories', icon: FolderTree },
  { href: '/admin/tags', label: 'Tags', icon: Tags },
  { href: '/admin/media', label: 'Media Library', icon: Library },
  { section: 'समुदाय' },
  { href: '/admin/comments', label: 'Comments', icon: MessageCircle },
  { href: '/admin/users', label: 'Users', icon: Users },
  { section: 'Ads & Content' },
  { href: '/admin/advertisements', label: 'Advertisements', icon: Megaphone },
  { href: '/admin/breaking-news', label: 'Breaking News', icon: Zap },
  { section: 'सेटिंग्स' },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
]

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession().catch(() => null)
  if (!user || user.role === 'READER') redirect('/login?redirect=/admin/dashboard')

  return (
    <div className="flex min-h-screen" style={{fontFamily:"'Inter',sans-serif"}}>
      <aside className="w-60 bg-[#0D1530] flex flex-col fixed inset-y-0 left-0 z-50 overflow-y-auto">
        <div className="p-4 border-b border-white/8 flex items-center gap-3">
          <Image src="/images/kesari-logo.png" alt="Kesari" width={80} height={40} className="h-9 w-auto brightness-0 invert"/>
          <div>
            <p className="text-white text-sm font-bold leading-tight">Kesari CMS</p>
            <p className="text-white/40 text-[10px]">Admin v4.0</p>
          </div>
        </div>
        <nav className="flex-1 px-3 py-3 space-y-0.5">
          {NAV.map((item, i) => {
            if ('section' in item) return <p key={i} className="text-[9.5px] uppercase tracking-widest text-white/28 px-3 pt-4 pb-1.5 font-bold">{item.section}</p>
            const Icon = item.icon
            return (
              <Link key={item.href} href={item.href} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-white/58 text-[13px] font-medium hover:bg-white/8 hover:text-white transition-all group">
                <Icon size={16} className="flex-shrink-0 group-hover:text-orange-400 transition-colors"/>
                {item.label}
                {item.badge && <span className="ml-auto text-[9px] font-bold bg-orange-500/25 text-orange-400 px-2 py-0.5 rounded-full">{item.badge}</span>}
              </Link>
            )
          })}
        </nav>
        <div className="p-4 border-t border-white/8">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white text-xs font-bold">
              {user.name?.split(' ').map((w: string) => w[0]).join('').slice(0,2).toUpperCase() ?? 'AD'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-bold truncate">{user.name}</p>
              <p className="text-white/40 text-[10px] truncate">{user.role}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/" className="flex-1 flex items-center justify-center gap-1.5 py-1.5 bg-white/10 hover:bg-white/15 text-white/70 text-xs rounded-lg transition-colors">
              <ChevronRight size={12} className="rotate-180"/>Site
            </Link>
            <form action="/api/auth/logout" method="POST" className="flex-1">
              <button type="submit" className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-white/10 hover:bg-red-500/20 text-white/70 hover:text-red-400 text-xs rounded-lg transition-colors">
                <LogOut size={12}/>Logout
              </button>
            </form>
          </div>
        </div>
      </aside>
      <div className="ml-60 flex-1 flex flex-col min-h-screen bg-[#F5F2EE]">
        {children}
      </div>
    </div>
  )
}
