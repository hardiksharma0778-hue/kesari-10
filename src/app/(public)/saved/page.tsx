// @ts-nocheck
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Bookmark } from 'lucide-react'
import { timeAgo } from '@/lib/utils'
export const dynamic = 'force-dynamic'
export default async function SavedPage() {
  const user = await getSession().catch(() => null)
  if (!user) redirect('/login')
  const savedPosts = await db.savedPost.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    include: { post: { include: { author: { select: { name: true } }, category: { select: { name: true, slug: true, color: true } } } } }
  }).catch(() => [])
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8"><Bookmark size={24} className="text-orange-500"/><h1 className="text-2xl font-black text-gray-800">Saved Articles</h1><span className="text-gray-500 text-sm">({savedPosts.length})</span></div>
      {savedPosts.length === 0 ? (
        <div className="text-center py-16 bg-white/90 rounded-2xl border border-white shadow-sm text-gray-400"><Bookmark size={48} className="mx-auto mb-4 opacity-20"/><p className="text-lg">कोई saved article नहीं।</p><Link href="/" className="mt-4 inline-block text-orange-500 font-semibold hover:underline">खबरें पढ़ें →</Link></div>
      ) : (
        <div className="space-y-4">
          {savedPosts.map(({ post }: any) => post && (
            <Link key={post.id} href={`/article/${post.slug}`} className="flex gap-4 bg-white/95 rounded-xl border border-white shadow-sm hover:shadow-md p-4 group transition-all">
              <div className="w-20 h-16 rounded-lg bg-gradient-to-br from-orange-50 to-orange-100 flex-shrink-0 flex items-center justify-center text-xl relative overflow-hidden">
                {post.coverImage ? <Image src={post.coverImage} alt={post.title} fill className="object-cover"/> : '📰'}
              </div>
              <div className="flex-1 min-w-0">
                {post.category && <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold text-white mb-1.5" style={{background: post.category.color || '#F6A84B'}}>{post.category.name}</span>}
                <h3 className="font-bold text-gray-800 group-hover:text-orange-600 transition-colors line-clamp-2">{post.title}</h3>
                <p className="text-xs text-gray-400 mt-1">{post.author?.name} · {timeAgo(post.publishedAt || post.createdAt)}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
