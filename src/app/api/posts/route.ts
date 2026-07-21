import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { slugify, readTime } from '@/lib/utils'
import { z } from 'zod'

const schema = z.object({
  title: z.string().min(3),
  content: z.string().min(1),
  excerpt: z.string().optional(),
  categoryId: z.string().optional().nullable(),
  tagIds: z.array(z.string()).optional(),
  status: z.enum(['DRAFT','REVIEW','SCHEDULED','PUBLISHED']).default('DRAFT'),
  type: z.enum(['ARTICLE','BLOG','VIDEO','GALLERY']).default('ARTICLE'),
  language: z.enum(['HINDI','GUJARATI','ENGLISH']).default('HINDI'),
  font: z.string().default('Noto Sans Devanagari'),
  isBreaking: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  coverImage: z.string().optional().nullable(),
  metaTitle: z.string().optional().nullable(),
  metaDesc: z.string().optional().nullable(),
  scheduledAt: z.string().optional().nullable(),
})

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const status = searchParams.get('status') || undefined
    const category = searchParams.get('category') || undefined
    const search = searchParams.get('search') || undefined
    const isAdmin = searchParams.get('admin') === '1'

    const where: any = {}
    if (!isAdmin) where.status = 'PUBLISHED'
    else if (status) where.status = status
    if (category) where.category = { slug: category }
    if (search) where.OR = [{ title: { contains: search } }, { excerpt: { contains: search } }]

    const [posts, total] = await Promise.all([
      db.post.findMany({ where, skip: (page-1)*limit, take: limit, orderBy: { publishedAt: 'desc' },
        include: { author: { select: { id: true, name: true, avatar: true } }, category: { select: { id: true, name: true, slug: true, color: true } }, tags: { include: { tag: true } }, _count: { select: { comments: true } } } }),
      db.post.count({ where })
    ])
    return Response.json({ posts, total, page, pages: Math.ceil(total/limit) })
  } catch {
    return Response.json({ posts: [], total: 0, page: 1, pages: 0 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAdmin()
    const body = await req.json()
    const data = schema.parse(body)
    let slug = slugify(data.title)
    const existing = await db.post.findUnique({ where: { slug } }).catch(() => null)
    if (existing) slug = `${slug}-${Date.now()}`
    const post = await db.post.create({
      data: {
        title: data.title, slug, content: data.content,
        excerpt: data.excerpt || data.content.replace(/<[^>]+>/g,'').slice(0,200),
        categoryId: data.categoryId || null,
        authorId: user.id, status: data.status, type: data.type, language: data.language,
        font: data.font, isBreaking: data.isBreaking, isFeatured: data.isFeatured,
        coverImage: data.coverImage || null, metaTitle: data.metaTitle || null, metaDesc: data.metaDesc || null,
        readTime: readTime(data.content),
        publishedAt: data.status === 'PUBLISHED' ? new Date() : null,
        scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
        tags: data.tagIds?.length ? { create: data.tagIds.map(tagId => ({ tagId })) } : undefined
      },
      include: { author: { select: { id: true, name: true } }, category: true, tags: { include: { tag: true } } }
    })
    return Response.json({ post }, { status: 201 })
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return Response.json({ error: 'Unauthorized' }, { status: 401 })
    if (err.message === 'FORBIDDEN') return Response.json({ error: 'Forbidden' }, { status: 403 })
    if (err?.name === 'ZodError') return Response.json({ error: err.errors[0].message }, { status: 400 })
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}
