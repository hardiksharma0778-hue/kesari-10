// @ts-nocheck
import { db } from '@/lib/db'
import Link from 'next/link'
import Image from 'next/image'
import { Search } from 'lucide-react'
import { timeAgo } from '@/lib/utils'
export const dynamic = 'force-dynamic'
export default async function SearchPage({ searchParams }: any) {
  const { q = '' } = await searchParams
  if (q.length < 2) return (
    <div className="max-w-4xl mx-auto px-4 py-16 text-center"><Search size={48} className="text-gray-300 mx-auto mb-4"/><h1 className="text-2xl font-black text-gray-800 mb-2">खोजें</h1><p className="text-gray-500">कम से कम 2 अक्षर टाइप करें।</p></div>
  )
  const [posts, categories, tags] = await Promise.all([
    db.post.findMany({ where: { status: 'PUBLISHED', OR: [{ title: { contains: q } }, { excerpt: { contains: q } }] }, take: 20, orderBy: { publishedAt: 'desc' }, include: { author: { select: { name: true } }, category: { select: { name: true, slug: true, color: true } } } }).catch(() => []),
    db.category.findMany({ where: { name: { contains: q } }, take: 5 }).catch(() => []),
    db.tag.findMany({ where: { name: { contains: q } }, take: 10 }).catch(() => [])
  ])
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8"><h1 className="text-2xl font-black text-gray-800 mb-1">"{q}" के लिए परिणाम</h1><p className="text-gray-500 text-sm">{posts.length} articles, {categories.length} categories, {tags.length} tags</p></div>
      {categories.length > 0 && (<div className="mb-6"><h2 className="text-sm font-bold text-gray-600 uppercase tracking-wide mb-3">Categories</h2><div className="flex flex-wrap gap-2">{categories.map((c: any) => (<Link key={c.id} href={`/category/${c.slug}`} className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-white hover:opacity-90 transition-opacity" style={{background: c.color || '#F6A84B'}}>{c.name}</Link>))}</div></div>)}
      {tags.length > 0 && (<div className="mb-6"><h2 className="text-sm font-bold text-gray-600 uppercase tracking-wide mb-3">Tags</h2><div className="flex flex-wrap gap-2">{tags.map((t: any) => (<span key={t.id} className="px-3 py-1.5 bg-white border border-gray-200 text-gray-700 text-sm rounded-full">#{t.name}</span>))}</div></div>)}
      <div className="space-y-4">
        <h2 className="text-sm font-bold text-gray-600 uppercase tracking-wide">Articles ({posts.length})</h2>
        {posts.map((post: any) => (
          <Link key={post.id} href={`/article/${post.slug}`} className="flex gap-4 bg-white/95 rounded-xl border border-white shadow-sm hover:shadow-md hover:border-orange-200 transition-all p-4 group">
            <div className="w-24 h-18 rounded-lg bg-gradient-to-br from-orange-50 to-orange-100 flex-shrink-0 flex items-center justify-center text-2xl relative overflow-hidden">
              {post.coverImage ? <Image src={post.coverImage} alt={post.title} fill className="object-cover"/> : '📰'}
            </div>
            <div className="flex-1 min-w-0">
              {post.category && <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold text-white mb-2" style={{background: post.category.color || '#F6A84B'}}>{post.category.name}</span>}
              <h3 className="font-bold text-gray-800 group-hover:text-orange-600 transition-colors line-clamp-2 mb-1">{post.title}</h3>
              <div className="flex items-center gap-3 text-xs text-gray-400"><span>{post.author?.name}</span><span>·</span><span>{timeAgo(post.publishedAt || post.createdAt)}</span></div>
            </div>
          </Link>
        ))}
        {posts.length === 0 && (<div className="text-center py-12 bg-white/90 rounded-xl border border-white text-gray-400"><Search size={40} className="mx-auto mb-3 opacity-30"/><p>"{q}" के लिए कोई article नहीं।</p></div>)}
      </div>
    </div>
  )
}
