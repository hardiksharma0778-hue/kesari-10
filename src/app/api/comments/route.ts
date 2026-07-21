import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const postId = searchParams.get('postId')
    const status = searchParams.get('status') || undefined
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const where: any = {}
    if (postId) where.postId = postId
    if (status) where.status = status
    const [comments, total] = await Promise.all([
      db.comment.findMany({ where, skip: (page-1)*limit, take: limit, orderBy: { createdAt: 'desc' }, include: { user: { select: { id: true, name: true, avatar: true, isBlocked: true, isMuted: true } }, post: { select: { id: true, title: true, slug: true } } } }),
      db.comment.count({ where })
    ])
    return Response.json({ comments, total, pages: Math.ceil(total/limit) })
  } catch { return Response.json({ comments: [], total: 0, pages: 0 }) }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth()
    if (user.isMuted) return Response.json({ error: 'You are muted from commenting' }, { status: 403 })
    const { text, postId, parentId } = await req.json()
    if (!text?.trim() || !postId) return Response.json({ error: 'Missing fields' }, { status: 400 })
    const post = await db.post.findUnique({ where: { id: postId } }).catch(() => null)
    if (!post) return Response.json({ error: 'Post not found' }, { status: 404 })
    const comment = await db.comment.create({ data: { text: text.trim(), postId, userId: user.id, parentId: parentId || null, status: 'PENDING' }, include: { user: { select: { id: true, name: true, avatar: true } } } })
    return Response.json({ comment }, { status: 201 })
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return Response.json({ error: 'Login to comment' }, { status: 401 })
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}
