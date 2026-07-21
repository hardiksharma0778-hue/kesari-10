// @ts-nocheck
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { formatDate, timeAgo, LANGUAGE_LABELS } from '@/lib/utils'
import { Eye, Clock, Tag, MessageCircle } from 'lucide-react'
import ArticleComments from '@/components/public/ArticleComments'
import ArticleActions from '@/components/public/ArticleActions'
import AdBanner from '@/components/public/AdBanner'

export async function generateMetadata({ params }: any) {
  const { slug } = await params
  const post = await db.post.findUnique({ where: { slug }, select: { title: true, excerpt: true, coverImage: true, metaTitle: true, metaDesc: true } }).catch(() => null)
  if (!post) return { title: 'Not Found' }
  return { title: post.metaTitle || post.title, description: post.metaDesc || post.excerpt || '' }
}

export default async function ArticlePage({ params }: any) {
  const { slug } = await params
  const [post, user] = await Promise.all([
    db.post.findUnique({
      where: { slug, status: 'PUBLISHED' },
      include: {
        author: { select: { id: true, name: true, avatar: true, bio: true } },
        category: { select: { id: true, name: true, slug: true, color: true } },
        tags: { include: { tag: true } },
        comments: {
          where: { status: 'APPROVED', parentId: null },
          orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
          include: {
            user: { select: { id: true, name: true, avatar: true } },
            replies: { where: { status: 'APPROVED' }, include: { user: { select: { id: true, name: true, avatar: true } } }, orderBy: { createdAt: 'asc' } }
          }
        },
        _count: { select: { likedBy: true, savedBy: true } }
      }
    }).catch(() => null),
    getSession().catch(() => null)
  ])

  if (!post) notFound()

  await db.post.update({ where: { id: post.id }, data: { views: { increment: 1 } } }).catch(() => {})

  const [userLiked, userSaved] = user ? await Promise.all([
    db.postLike.findUnique({ where: { userId_postId: { userId: user.id, postId: post.id } } }).catch(() => null),
    db.savedPost.findUnique({ where: { userId_postId: { userId: user.id, postId: post.id } } }).catch(() => null),
  ]) : [null, null]

  const related = await db.post.findMany({
    where: { status: 'PUBLISHED', categoryId: post.categoryId ?? '', NOT: { id: post.id } },
    take: 4, orderBy: { publishedAt: 'desc' },
    select: { id: true, title: true, slug: true, coverImage: true, publishedAt: true, createdAt: true }
  }).catch(() => [])

  const langLabel = LANGUAGE_LABELS[post.language] || 'हिंदी'
  const fontFamily = post.font || 'Noto Sans Devanagari'

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <article className="lg:col-span-8">
          <nav className="flex items-center gap-2 text-xs text-gray-500 mb-5 flex-wrap">
            <Link href="/" className="hover:text-orange-500 transition-colors">होम</Link>
            <span>/</span>
            {post.category && <><Link href={`/category/${post.category.slug}`} className="hover:text-orange-500 transition-colors">{post.category.name}</Link><span>/</span></>}
            <span className="text-gray-400 truncate max-w-xs">{post.title}</span>
          </nav>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-50 overflow-hidden">
            {post.coverImage && (
              <div className="aspect-video relative overflow-hidden">
                <Image src={post.coverImage} alt={post.title} fill className="object-cover"/>
              </div>
            )}
            <div className="p-6 lg:p-8">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {post.category && <Link href={`/category/${post.category.slug}`}><span className="px-3 py-1 rounded-full text-xs font-black text-white hover:opacity-80 transition-opacity" style={{background: post.category.color || '#F6A84B'}}>{post.category.name}</span></Link>}
                <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full">{langLabel}</span>
                {post.isBreaking && <span className="px-3 py-1 bg-red-600 text-white text-xs font-black rounded-full animate-pulse">⚡ BREAKING</span>}
                {post.readTime && <span className="px-2 py-1 bg-gray-50 text-gray-500 text-xs rounded-full">📖 {post.readTime} मिनट</span>}
              </div>
              <h1 className="text-2xl md:text-3xl font-black leading-tight text-gray-900 mb-4" style={{fontFamily: `'${fontFamily}',sans-serif`}}>{post.title}</h1>
              {post.excerpt && <p className="text-base text-gray-600 leading-relaxed mb-5 pb-5 border-b border-gray-100 font-medium">{post.excerpt}</p>}
              <div className="flex flex-wrap items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-black text-sm flex-shrink-0">
                    {post.author?.name?.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase() ?? '?'}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-800">{post.author?.name}</p>
                    {post.author?.bio && <p className="text-xs text-gray-500 line-clamp-1">{post.author.bio}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap">
                  <span><Clock size={12} className="inline mr-1"/>{formatDate(post.publishedAt || post.createdAt)}</span>
                  <span><Eye size={12} className="inline mr-1"/>{post.views} views</span>
                  <span><MessageCircle size={12} className="inline mr-1"/>{post.comments?.length ?? 0} comments</span>
                </div>
              </div>
              <AdBanner position="INSIDE_ARTICLE" className="mb-6"/>
              <div className="article-content text-gray-800" style={{fontFamily: `'${fontFamily}',sans-serif`, fontSize: '16px', lineHeight: '1.85'}} dangerouslySetInnerHTML={{ __html: post.content }}/>
              {post.tags?.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 mt-8 pt-6 border-t border-gray-100">
                  <Tag size={14} className="text-gray-400"/>
                  {post.tags.map(({ tag }: any) => (
                    <span key={tag.id} className="px-3 py-1 bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-700 rounded-full hover:bg-orange-50 hover:border-orange-200 hover:text-orange-700 cursor-pointer transition-colors">#{tag.name}</span>
                  ))}
                </div>
              )}
              <ArticleActions postId={post.id} likeCount={post._count?.likedBy ?? 0} saveCount={post._count?.savedBy ?? 0} isLiked={!!userLiked} isSaved={!!userSaved} isLoggedIn={!!user} shareUrl={`/article/${post.slug}`} shareTitle={post.title}/>
            </div>
          </div>
          <ArticleComments postId={post.id} comments={post.comments ?? []} user={user}/>
        </article>

        <aside className="lg:col-span-4 space-y-5">
          <AdBanner position="RIGHT_SIDEBAR"/>
          {related.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-50 overflow-hidden">
              <div className="px-4 py-3 bg-gradient-to-r from-orange-500 to-orange-600">
                <h3 className="font-black text-white text-sm">संबंधित खबरें</h3>
              </div>
              <div className="p-4 space-y-4">
                {related.map((p: any) => (
                  <Link key={p.id} href={`/article/${p.slug}`} className="group flex gap-3">
                    <div className="w-16 h-12 rounded-lg bg-gradient-to-br from-orange-50 to-gray-100 flex-shrink-0 relative overflow-hidden flex items-center justify-center text-xl opacity-20">
                      {p.coverImage ? <Image src={p.coverImage} alt={p.title} fill className="object-cover opacity-100"/> : '📰'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-gray-700 group-hover:text-orange-600 transition-colors line-clamp-2 leading-snug">{p.title}</p>
                      <p className="text-[11px] text-gray-400 mt-1">{timeAgo(p.publishedAt || p.createdAt)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
