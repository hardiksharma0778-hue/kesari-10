import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { slugify, readTime } from '@/lib/utils'

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const post = await db.post.findFirst({ where: { OR: [{ id }, { slug: id }] }, include: { author: { select: { id: true, name: true, avatar: true } }, category: true, tags: { include: { tag: true } }, comments: { where: { status: 'APPROVED', parentId: null }, include: { user: { select: { id: true, name: true, avatar: true } }, replies: { include: { user: { select: { id: true, name: true, avatar: true } } } } }, orderBy: { createdAt: 'desc' } } } })
    if (!post) return Response.json({ error: 'Not found' }, { status: 404 })
    await db.post.update({ where: { id: post.id }, data: { views: { increment: 1 } } }).catch(() => {})
    return Response.json({ post })
  } catch { return Response.json({ error: 'Server error' }, { status: 500 }) }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAdmin()
    const { id } = await params
    const body = await req.json()
    const existing = await db.post.findUnique({ where: { id } })
    if (!existing) return Response.json({ error: 'Not found' }, { status: 404 })
    const updateData: any = { ...body }
    delete updateData.tagIds
    if (body.content) updateData.readTime = readTime(body.content)
    if (body.status === 'PUBLISHED' && existing.status !== 'PUBLISHED') updateData.publishedAt = new Date()
    if (body.title && body.title !== existing.title) {
      let slug = slugify(body.title)
      const dup = await db.post.findFirst({ where: { slug, NOT: { id } } }).catch(() => null)
      if (dup) slug = `${slug}-${Date.now()}`
      updateData.slug = slug
    }
    if (body.tagIds !== undefined) {
      await db.postTag.deleteMany({ where: { postId: id } }).catch(() => {})
      if (body.tagIds.length > 0) await db.postTag.createMany({ data: body.tagIds.map((tagId: string) => ({ postId: id, tagId })) }).catch(() => {})
    }
    const post = await db.post.update({ where: { id }, data: updateData, include: { author: { select: { id: true, name: true } }, category: true, tags: { include: { tag: true } } } })
    return Response.json({ post })
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return Response.json({ error: 'Unauthorized' }, { status: 401 })
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin()
    const { id } = await params
    await db.post.delete({ where: { id } })
    return Response.json({ success: true })
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return Response.json({ error: 'Unauthorized' }, { status: 401 })
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}
