// @ts-nocheck
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import AdminTopbar from '@/components/admin/AdminTopbar'
import { FileText, Users, MessageCircle, FolderTree, Eye, TrendingUp, AlertCircle, Clock } from 'lucide-react'
import Link from 'next/link'
import { timeAgo, STATUS_COLORS, cn } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const user = await getSession().catch(() => null)

  const [
    totalPosts, publishedPosts, draftPosts, reviewPosts,
    totalUsers, totalComments, pendingComments, totalCategories,
    totalTags, totalAds, recentPosts, recentComments, recentUsers, mostViewed
  ] = await Promise.all([
    db.post.count().catch(() => 0),
    db.post.count({ where: { status: 'PUBLISHED' } }).catch(() => 0),
    db.post.count({ where: { status: 'DRAFT' } }).catch(() => 0),
    db.post.count({ where: { status: 'REVIEW' } }).catch(() => 0),
    db.user.count().catch(() => 0),
    db.comment.count().catch(() => 0),
    db.comment.count({ where: { status: 'PENDING' } }).catch(() => 0),
    db.category.count().catch(() => 0),
    db.tag.count().catch(() => 0),
    db.advertisement?.count().catch(() => 0) ?? Promise.resolve(0),
    db.post.findMany({ take: 5, orderBy: { createdAt: 'desc' }, include: { author: { select: { name: true } }, category: { select: { name: true, color: true } } } }).catch(() => []),
    db.comment.findMany({ take: 5, orderBy: { createdAt: 'desc' }, include: { user: { select: { name: true } }, post: { select: { title: true, slug: true } } } }).catch(() => []),
    db.user.findMany({ take: 5, orderBy: { createdAt: 'desc' }, select: { id: true, name: true, email: true, role: true, createdAt: true } }).catch(() => []),
    db.post.findFirst({ where: { status: 'PUBLISHED' }, orderBy: { views: 'desc' }, include: { author: { select: { name: true } } } }).catch(() => null),
  ])

  const stats = [
    { label: 'Total Articles', value: totalPosts, icon: FileText, bg: 'bg-orange-50', color: 'text-orange-600', href: '/admin/posts' },
    { label: 'Published', value: publishedPosts, icon: TrendingUp, bg: 'bg-green-50', color: 'text-green-600', href: '/admin/posts?status=PUBLISHED' },
    { label: 'Drafts', value: draftPosts, icon: Clock, bg: 'bg-gray-50', color: 'text-gray-600', href: '/admin/posts?status=DRAFT' },
    { label: 'Under Review', value: reviewPosts, icon: AlertCircle, bg: 'bg-yellow-50', color: 'text-yellow-600', href: '/admin/posts?status=REVIEW' },
    { label: 'Total Users', value: totalUsers, icon: Users, bg: 'bg-blue-50', color: 'text-blue-600', href: '/admin/users' },
    { label: 'Total Comments', value: totalComments, icon: MessageCircle, bg: 'bg-purple-50', color: 'text-purple-600', href: '/admin/comments' },
    { label: 'Pending Comments', value: pendingComments, icon: MessageCircle, bg: 'bg-red-50', color: 'text-red-600', href: '/admin/comments?status=PENDING' },
    { label: 'Categories', value: totalCategories, icon: FolderTree, bg: 'bg-teal-50', color: 'text-teal-600', href: '/admin/categories' },
  ]

  return (
    <>
      <AdminTopbar title="Dashboard" subtitle={`स्वागत है${user ? ', ' + user.name : ''} — पोर्टल ओवरव्यू`} />
      <div className="p-7 space-y-7">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map(s => (
            <Link key={s.label} href={s.href} className="bg-white rounded-xl border border-[#E8E0D5] p-4 hover:shadow-md hover:border-orange-200 transition-all group">
              <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mb-3', s.bg)}>
                <s.icon size={18} className={s.color}/>
              </div>
              <p className="text-2xl font-black text-gray-800">{s.value}</p>
              <p className="text-xs text-gray-500 mt-1 font-medium">{s.label}</p>
            </Link>
          ))}
        </div>

        {mostViewed && (
          <div className="bg-white rounded-xl border-l-4 border-l-orange-400 border border-[#E8E0D5] p-5 flex items-center gap-4">
            <Eye size={28} className="text-orange-400 flex-shrink-0"/>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-orange-500 uppercase tracking-wide mb-1">सबसे ज़्यादा देखा गया</p>
              <p className="font-bold text-gray-800 truncate">{mostViewed.title}</p>
              <p className="text-xs text-gray-500 mt-1">✍ {mostViewed.author?.name} · {mostViewed.views} views</p>
            </div>
            <Link href={`/admin/posts/${mostViewed.id}/edit`} className="px-3 py-1.5 border border-[#E0D8CE] rounded-lg text-xs font-semibold text-gray-600 hover:border-orange-400 hover:text-orange-600 transition-colors flex-shrink-0">Edit</Link>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl border border-[#E8E0D5] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EDE8E0] flex items-center justify-between">
              <h3 className="font-bold text-gray-800">Recent Articles</h3>
              <Link href="/admin/posts" className="text-xs text-orange-500 font-semibold hover:underline">सभी देखें</Link>
            </div>
            <div className="divide-y divide-[#F5F0EA]">
              {recentPosts.length === 0 ? (
                <p className="px-5 py-8 text-center text-gray-400 text-sm">अभी कोई article नहीं। <Link href="/admin/posts/create" className="text-orange-500 hover:underline">पहला article बनाएं →</Link></p>
              ) : recentPosts.map((post: any) => (
                <div key={post.id} className="px-5 py-3 flex items-center gap-3 hover:bg-orange-50/40 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{post.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">✍ {post.author?.name} · {timeAgo(post.createdAt)}</p>
                  </div>
                  {post.category && <span className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white flex-shrink-0" style={{background:post.category.color||'#F6A84B'}}>{post.category.name}</span>}
                  <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-bold flex-shrink-0', STATUS_COLORS[post.status]||'bg-gray-100 text-gray-600')}>{post.status}</span>
                  <Link href={`/admin/posts/${post.id}/edit`} className="text-xs text-gray-400 hover:text-orange-500 flex-shrink-0">Edit</Link>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <div className="bg-white rounded-xl border border-[#E8E0D5] overflow-hidden">
              <div className="px-4 py-3 border-b border-[#EDE8E0] flex items-center justify-between">
                <h3 className="font-bold text-gray-800 text-sm">Pending Comments</h3>
                {pendingComments > 0 && <span className="w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">{pendingComments}</span>}
              </div>
              <div className="divide-y divide-[#F5F0EA]">
                {recentComments.filter((c: any) => c.status === 'PENDING').slice(0,4).map((c: any) => (
                  <div key={c.id} className="px-4 py-3">
                    <p className="text-xs font-semibold text-gray-700">{c.user?.name}</p>
                    <p className="text-xs text-gray-500 truncate mt-0.5">{c.text}</p>
                  </div>
                ))}
                {recentComments.filter((c: any) => c.status === 'PENDING').length === 0 && (
                  <p className="px-4 py-6 text-center text-xs text-gray-400">कोई pending comment नहीं ✓</p>
                )}
              </div>
              <div className="px-4 py-2 border-t border-[#EDE8E0]">
                <Link href="/admin/comments?status=PENDING" className="text-xs text-orange-500 font-semibold hover:underline">सभी देखें →</Link>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#E8E0D5] overflow-hidden">
              <div className="px-4 py-3 border-b border-[#EDE8E0]"><h3 className="font-bold text-gray-800 text-sm">Latest Users</h3></div>
              <div className="divide-y divide-[#F5F0EA]">
                {recentUsers.length === 0 ? (
                  <p className="px-4 py-6 text-center text-xs text-gray-400">कोई user नहीं</p>
                ) : recentUsers.map((u: any) => (
                  <div key={u.id} className="px-4 py-2.5 flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-orange-400 flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0">{u.name[0]}</div>
                    <div className="flex-1 min-w-0"><p className="text-xs font-semibold text-gray-700 truncate">{u.name}</p><p className="text-[10px] text-gray-400">{u.role}</p></div>
                  </div>
                ))}
              </div>
              <div className="px-4 py-2 border-t border-[#EDE8E0]"><Link href="/admin/users" className="text-xs text-orange-500 font-semibold hover:underline">सभी देखें →</Link></div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
