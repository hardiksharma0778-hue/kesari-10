// @ts-nocheck
import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { timeAgo } from '@/lib/utils'
import { Eye, Clock, MessageCircle } from 'lucide-react'

export async function generateMetadata({ params }: any) {
  const { slug } = await params
  const category = await db.category.findFirst({ where: { slug } }).catch(() => null)
  if (!category) return { title: 'Category Not Found' }
  return { title: `${category.name} — The Kesari Times`, description: `${category.name} की सभी ताज़ा खबरें` }
}

export default async function CategoryPage({ params, searchParams }: any) {
  const { slug } = await params
  const { page = '1' } = await searchParams
  const pageNum = parseInt(page)
  const limit = 12

  const category = await db.category.findFirst({
    where: { slug },
    include: { children: { orderBy: { order: 'asc' } } }
  }).catch(() => null)

  if (!category) notFound()

  const where = {
    status: 'PUBLISHED',
    OR: [{ categoryId: category.id }, { category: { parentId: category.id } }]
  }

  const [posts, total] = await Promise.all([
    db.post.findMany({ where, skip: (pageNum - 1) * limit, take: limit, orderBy: { publishedAt: 'desc' }, include: { author: { select: { name: true } }, _count: { select: { comments: true } } } }).catch(() => []),
    db.post.count({ where }).catch(() => 0)
  ])

  const pages = Math.ceil(total / limit)

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="rounded-2xl overflow-hidden mb-8 p-8" style={{background: `linear-gradient(135deg, ${category.color || '#F6A84B'}, ${category.color || '#F6A84B'}bb)`}}>
        <div className="text-4xl mb-3">{category.icon || '📰'}</div>
        <h1 className="text-3xl font-black text-white mb-2">{category.name}</h1>
        <p className="text-white/70 text-sm">{total} खबरें</p>
        {category.children?.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {category.children.map((sub: any) => (
              <Link key={sub.id} href={`/category/${sub.slug}`} className="px-4 py-1.5 bg-white/20 hover:bg-white/35 text-white text-xs font-bold rounded-full transition-colors">{sub.name}</Link>
            ))}
          </div>
        )}
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-20 bg-white/80 rounded-2xl border border-white shadow-sm">
          <div className="text-5xl mb-4">📭</div>
          <p className="text-lg font-semibold text-gray-600">इस कैटेगरी में अभी कोई खबर नहीं।</p>
          <Link href="/" className="mt-4 inline-block text-orange-500 hover:underline">← होम पर जाएं</Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {posts.map((post: any) => (
              <Link key={post.id} href={`/article/${post.slug}`} className="group bg-white/95 rounded-xl border border-white shadow-sm hover:shadow-md hover:border-orange-200 transition-all overflow-hidden">
                <div className="aspect-video bg-gradient-to-br from-orange-50 to-orange-100 relative flex items-center justify-center overflow-hidden">
                  {post.coverImage ? <Image src={post.coverImage} alt={post.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500"/> : <span className="text-4xl opacity-20">📰</span>}
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-gray-800 group-hover:text-orange-600 transition-colors line-clamp-2 mb-2">{post.title}</h3>
                  <div className="flex items-center gap-3 text-xs text-gray-400">
                    <span>{post.author?.name}</span>
                    <span>·</span>
                    <span><Clock size={11} className="inline mr-0.5"/>{timeAgo(post.publishedAt || post.createdAt)}</span>
                    <span><Eye size={11} className="inline mr-0.5"/>{post.views}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          {pages > 1 && (
            <div className="flex justify-center gap-2">
              {Array.from({ length: Math.min(pages, 10) }, (_, i) => i + 1).map(p => (
                <Link key={p} href={`/category/${slug}?page=${p}`} className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold border transition-colors ${pageNum === p ? 'bg-orange-500 text-white border-transparent' : 'bg-white border-gray-200 text-gray-600 hover:border-orange-300'}`}>{p}</Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
