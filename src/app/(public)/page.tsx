<div className="bg-red-500 text-white p-4 text-center font-bold">
  KESARI WEBSITE IS LIVE
</div>
import { db } from '@/lib/db'
import Link from 'next/link'
import Image from 'next/image'
import { timeAgo, truncate } from '@/lib/utils'
import { Eye, MessageCircle, Clock, TrendingUp, Flame, Star } from 'lucide-react'
import AdBanner from '@/components/public/AdBanner'

export const revalidate = 60

async function getHomeData() {
  const [featured, latest, trending, categories] = await Promise.all([
    db.post.findMany({ where: { status: 'PUBLISHED', isFeatured: true }, take: 5, orderBy: { publishedAt: 'desc' }, include: { author: { select: { name: true } }, category: { select: { name: true, slug: true, color: true } }, _count: { select: { comments: true } } } }).catch(() => []),
    db.post.findMany({ where: { status: 'PUBLISHED' }, take: 12, orderBy: { publishedAt: 'desc' }, include: { author: { select: { name: true } }, category: { select: { name: true, slug: true, color: true } }, _count: { select: { comments: true } } } }).catch(() => []),
    db.post.findMany({ where: { status: 'PUBLISHED' }, take: 5, orderBy: { views: 'desc' }, include: { category: { select: { name: true, slug: true, color: true } } } }).catch(() => []),
    db.category.findMany({ where: { parentId: null }, take: 10, orderBy: { order: 'asc' }, include: { _count: { select: { posts: { where: { status: 'PUBLISHED' } } } } } }).catch(() => []),
  ])
  const hero = featured[0] || latest[0] || null
  const sideStories = featured.length > 1 ? featured.slice(1, 5) : latest.slice(1, 5)
  return { hero, sideStories, latest, trending, categories }
}

function ArticleCard({ post }: { post: any }) {
  return (
    <Link href={`/article/${post.slug}`} className="group block bg-white rounded-xl shadow-sm hover:shadow-md border border-transparent hover:border-orange-100 transition-all overflow-hidden">
      <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 relative overflow-hidden">
        {post.coverImage
          ? <Image src={post.coverImage} alt={post.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500"/>
          : <div className="absolute inset-0 flex items-center justify-center text-4xl opacity-20">📰</div>}
        {post.category && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-xs font-bold text-white shadow" style={{background: post.category.color || '#F6A84B'}}>{post.category.name}</span>
        )}
      </div>
      <div className="p-3">
        <h3 className="text-sm font-bold text-gray-800 group-hover:text-orange-600 transition-colors line-clamp-2 leading-snug mb-2">{post.title}</h3>
        <div className="flex items-center gap-3 text-[11px] text-gray-400">
          <span className="flex items-center gap-1"><Clock size={10}/>{timeAgo(post.publishedAt || post.createdAt)}</span>
          <span className="flex items-center gap-1"><Eye size={10}/>{post.views}</span>
          {post._count && <span className="flex items-center gap-1"><MessageCircle size={10}/>{post._count.comments}</span>}
        </div>
      </div>
    </Link>
  )
}

export default async function HomePage() {
  const { hero, sideStories, latest, trending, categories } = await getHomeData()

  if (!hero) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="text-6xl mb-6">📰</div>
        <p className="text-2xl font-black text-gray-700 mb-3">The Kesari Times में आपका स्वागत है</p>
        <p className="text-gray-500 mb-8 max-w-md mx-auto">Database connected है। अभी कोई खबर प्रकाशित नहीं है। Admin से login करें और पहली खबर publish करें।</p>
        <Link href="/login" className="inline-flex items-center gap-2 px-8 py-4 bg-orange-500 text-white font-bold rounded-xl hover:bg-orange-600 transition-colors shadow-lg text-lg">
          Admin Login → Publish First Story
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-8">
      <AdBanner position="TOP_LEADERBOARD" className="py-2"/>

      {/* Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8">
          <Link href={`/article/${hero.slug}`} className="group relative block bg-gray-900 rounded-2xl overflow-hidden shadow-lg aspect-[16/9]">
            {hero.coverImage
              ? <Image src={hero.coverImage} alt={hero.title} fill className="object-cover opacity-75 group-hover:opacity-80 group-hover:scale-105 transition-all duration-500"/>
              : <div className="absolute inset-0 bg-gradient-to-br from-orange-800 to-gray-900 flex items-center justify-center text-8xl opacity-20">📰</div>}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"/>
            <div className="absolute bottom-0 left-0 right-0 p-6">
              {hero.isBreaking && <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-600 text-white text-xs font-black rounded-full mb-3 animate-pulse">⚡ BREAKING</span>}
              {hero.category && !hero.isBreaking && <span className="inline-block px-3 py-1 text-xs font-black text-white rounded-full mb-3" style={{background: hero.category.color || '#F6A84B'}}>{hero.category.name}</span>}
              <h1 className="text-white text-xl md:text-2xl xl:text-3xl font-black leading-tight mb-3 group-hover:text-orange-200 transition-colors">{hero.title}</h1>
              <div className="flex items-center gap-4 text-white/60 text-xs">
                {hero.author && <span>✍ {hero.author.name}</span>}
                <span><Clock size={11} className="inline mr-1"/>{timeAgo(hero.publishedAt || hero.createdAt)}</span>
                <span><Eye size={11} className="inline mr-1"/>{hero.views}</span>
              </div>
            </div>
          </Link>
        </div>
        <div className="lg:col-span-4 flex flex-col gap-3">
          {sideStories.slice(0, 4).map((p: any, i: number) => (
            <Link key={p.id} href={`/article/${p.slug}`} className="group flex gap-3 bg-white rounded-xl p-3 shadow-sm hover:shadow-md border border-transparent hover:border-orange-100 transition-all">
              <span className="text-2xl font-black text-orange-100 min-w-7 leading-tight flex-shrink-0">{i + 1}</span>
              <div className="flex-1 min-w-0">
                {p.category && <span className="text-[10px] font-black uppercase tracking-wide" style={{color: p.category.color || '#F6A84B'}}>{p.category.name}</span>}
                <p className="text-sm font-bold text-gray-800 group-hover:text-orange-600 transition-colors line-clamp-2 leading-snug mt-0.5">{p.title}</p>
                <p className="text-[11px] text-gray-400 mt-1">{timeAgo(p.publishedAt || p.createdAt)}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <AdBanner position="BELOW_NAV"/>

      {/* Main content + sidebars */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="hidden xl:flex xl:col-span-1 justify-center">
          <AdBanner position="LEFT_SIDEBAR"/>
        </div>
        <div className="lg:col-span-8 xl:col-span-7">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-1 h-7 bg-orange-500 rounded-full"/>
            <h2 className="text-xl font-black text-gray-800">ताज़ा खबरें</h2>
          </div>
          {latest.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-gray-100 text-gray-400">
              <p>अभी कोई खबर नहीं।</p>
            </div>
          ) : (
            <div className="space-y-4">
              {latest.map((post: any, idx: number) => (
                <div key={post.id}>
                  {idx === 3 && <AdBanner position="BETWEEN_ARTICLES" className="py-2"/>}
                  <Link href={`/article/${post.slug}`} className="group flex gap-4 bg-white rounded-xl border border-transparent hover:border-orange-100 shadow-sm hover:shadow-md transition-all p-3">
                    <div className="w-28 h-20 rounded-xl flex-shrink-0 relative overflow-hidden bg-gradient-to-br from-orange-50 to-gray-100">
                      {post.coverImage
                        ? <Image src={post.coverImage} alt={post.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500"/>
                        : <div className="absolute inset-0 flex items-center justify-center text-3xl opacity-20">📰</div>}
                    </div>
                    <div className="flex-1 min-w-0">
                      {post.category && <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-black text-white mb-1.5" style={{background: post.category.color || '#F6A84B'}}>{post.category.name}</span>}
                      <h3 className="text-sm font-bold text-gray-800 group-hover:text-orange-600 transition-colors line-clamp-2 leading-snug mb-1.5">{post.title}</h3>
                      {post.excerpt && <p className="text-xs text-gray-500 line-clamp-1">{truncate(post.excerpt, 100)}</p>}
                      <div className="flex items-center gap-3 text-[11px] text-gray-400 mt-1.5">
                        <span>{post.author?.name}</span>
                        <span>·</span>
                        <span><Clock size={10} className="inline mr-0.5"/>{timeAgo(post.publishedAt || post.createdAt)}</span>
                        <span><Eye size={10} className="inline mr-0.5"/>{post.views}</span>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 xl:col-span-4 space-y-6">
          <AdBanner position="RIGHT_SIDEBAR"/>
          {trending.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-50 overflow-hidden">
              <div className="px-4 py-3 bg-gradient-to-r from-orange-500 to-orange-600 flex items-center gap-2">
                <Flame size={16} className="text-white"/>
                <h3 className="font-black text-white text-sm">सबसे ज़्यादा पढ़ी गई</h3>
              </div>
              <div className="p-3 space-y-3">
                {trending.map((post: any, i: number) => (
                  <Link key={post.id} href={`/article/${post.slug}`} className="flex gap-3 group">
                    <span className={`text-xl font-black min-w-7 leading-tight flex-shrink-0 ${i < 2 ? 'text-orange-400' : 'text-gray-200'}`}>{i + 1}</span>
                    <div>
                      <p className="text-xs font-bold text-gray-700 group-hover:text-orange-600 transition-colors line-clamp-2 leading-snug">{post.title}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5"><Eye size={9} className="inline mr-0.5"/>{post.views}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
          {categories.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-50 overflow-hidden">
              <div className="px-4 py-3 bg-gradient-to-r from-gray-800 to-gray-900 flex items-center gap-2">
                <Star size={16} className="text-orange-400"/>
                <h3 className="font-black text-white text-sm">Topics</h3>
              </div>
              <div className="p-4 flex flex-wrap gap-2">
                {categories.map((cat: any) => (
                  <Link key={cat.id} href={`/category/${cat.slug}`} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-white hover:opacity-90 transition-opacity shadow-sm" style={{background: cat.color || '#F6A84B'}}>
                    {cat.icon} {cat.name} <span className="opacity-70 text-[10px]">({cat._count?.posts || 0})</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {latest.length > 6 && (
        <section>
          <div className="flex items-center gap-3 mb-5">
            <div className="w-1 h-7 bg-green-500 rounded-full"/>
            <h2 className="text-xl font-black text-gray-800">और खबरें</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {latest.slice(6, 10).map((post: any) => <ArticleCard key={post.id} post={post}/>)}
          </div>
        </section>
      )}
      <AdBanner position="FOOTER_BANNER" className="py-2"/>
    </div>
  )
}
