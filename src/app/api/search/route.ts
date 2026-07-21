import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const q = searchParams.get('q') || ''
    if (q.length < 2) return Response.json({ posts: [], categories: [], tags: [] })
    const [posts, categories, tags] = await Promise.all([
      db.post.findMany({ where: { status: 'PUBLISHED', OR: [{ title: { contains: q } }, { excerpt: { contains: q } }] }, take: 10, orderBy: { publishedAt: 'desc' }, select: { id:true,title:true,slug:true,excerpt:true,coverImage:true,publishedAt:true,category:{ select:{ name:true,color:true } } } }).catch(() => []),
      db.category.findMany({ where: { name: { contains: q } }, take: 5, select: { id:true,name:true,slug:true,color:true } }).catch(() => []),
      db.tag.findMany({ where: { name: { contains: q } }, take: 5, select: { id:true,name:true,slug:true } }).catch(() => [])
    ])
    return Response.json({ posts, categories, tags, query: q })
  } catch { return Response.json({ posts: [], categories: [], tags: [] }) }
}
