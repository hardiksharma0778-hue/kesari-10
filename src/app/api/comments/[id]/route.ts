import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin, getSession } from '@/lib/auth'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const session = await getSession()
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
    const comment = await db.comment.findUnique({ where: { id }, select: { userId: true } })
    if (!comment) return Response.json({ error: 'Not found' }, { status: 404 })
    const isAdmin = session.role === 'ADMIN' || session.role === 'SUPER_ADMIN'
    const isOwner = comment.userId === session.id
    if (!isAdmin && !isOwner) return Response.json({ error: 'Forbidden' }, { status: 403 })
    // Admins can change status, pin; owners can only edit text
    const data: any = {}
    if (isAdmin && body.status !== undefined) data.status = body.status
    if (isAdmin && body.isPinned !== undefined) data.isPinned = body.isPinned
    if ((isOwner || isAdmin) && body.text !== undefined) { data.text = body.text; if (isOwner && !isAdmin) data.status = 'PENDING' }
    const updated = await db.comment.update({ where: { id }, data })
    return Response.json({ comment: updated })
  } catch {
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const session = await getSession()
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
    const comment = await db.comment.findUnique({ where: { id }, select: { userId: true } })
    if (!comment) return Response.json({ error: 'Not found' }, { status: 404 })
    const isAdmin = session.role === 'ADMIN' || session.role === 'SUPER_ADMIN'
    const isOwner = comment.userId === session.id
    if (!isAdmin && !isOwner) return Response.json({ error: 'Forbidden' }, { status: 403 })
    await db.comment.delete({ where: { id } })
    return Response.json({ success: true })
  } catch {
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}
