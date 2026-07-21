import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin, requireSuperAdmin, getSession, hashPassword } from '@/lib/auth'
export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin()
    const { id } = await params
    const user = await db.user.findUnique({ where: { id }, select: { id:true,name:true,email:true,role:true,avatar:true,bio:true,phone:true,isBlocked:true,isMuted:true,blockReason:true,muteReason:true,blockedAt:true,blockedBy:true,lastLoginAt:true,createdAt:true,_count:{ select:{ posts:true,comments:true } } } })
    if (!user) return Response.json({ error: 'Not found' }, { status: 404 })
    return Response.json({ user })
  } catch { return Response.json({ error: 'Server error' }, { status: 500 }) }
}
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const me = await requireAdmin()
    const { id } = await params
    const body = await req.json()
    const data: any = {}
    if (body.name !== undefined && (me.id === id || me.role === 'SUPER_ADMIN')) data.name = body.name
    if (body.bio !== undefined && me.id === id) data.bio = body.bio
    if (body.phone !== undefined && me.id === id) data.phone = body.phone
    if (body.avatar !== undefined && me.id === id) data.avatar = body.avatar
    if (body.isBlocked !== undefined) {
      data.isBlocked = body.isBlocked
      if (body.isBlocked) { data.blockReason = body.blockReason || 'Blocked by admin'; data.blockedAt = new Date(); data.blockedBy = me.name }
      else { data.blockReason = null; data.blockedAt = null; data.blockedBy = null }
    }
    if (body.isMuted !== undefined) { data.isMuted = body.isMuted; data.muteReason = body.isMuted ? (body.muteReason || 'Muted by admin') : null }
    if (body.role !== undefined) {
      if (me.role !== 'SUPER_ADMIN') return Response.json({ error: 'Only Super Admin can change roles' }, { status: 403 })
      data.role = body.role
    }
    if (body.password !== undefined) {
      if (me.id !== id && me.role !== 'SUPER_ADMIN') return Response.json({ error: 'Forbidden' }, { status: 403 })
      data.password = await hashPassword(body.password)
    }
    const user = await db.user.update({ where: { id }, data, select: { id:true,name:true,email:true,role:true,avatar:true,isBlocked:true,isMuted:true,blockReason:true,muteReason:true,lastLoginAt:true,createdAt:true } })
    return Response.json({ user })
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return Response.json({ error: 'Unauthorized' }, { status: 401 })
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}
export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireSuperAdmin()
    const { id } = await params
    await db.session.deleteMany({ where: { userId: id } }).catch(() => {})
    await db.user.delete({ where: { id } })
    return Response.json({ success: true })
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return Response.json({ error: 'Unauthorized' }, { status: 401 })
    if (err.message === 'FORBIDDEN') return Response.json({ error: 'Super Admin only' }, { status: 403 })
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}
