import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
export async function GET(req: NextRequest) {
  try {
    await requireAdmin()
    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') || ''
    const filter = searchParams.get('filter') || 'all'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = 20
    const where: any = {}
    if (search) where.OR = [{ name: { contains: search } }, { email: { contains: search } }]
    if (filter === 'blocked') where.isBlocked = true
    if (filter === 'muted') where.isMuted = true
    if (filter === 'admin') where.role = { in: ['ADMIN','SUPER_ADMIN'] }
    if (filter === 'reader') where.role = 'READER'
    const [users, total] = await Promise.all([
      db.user.findMany({ where, skip:(page-1)*limit, take:limit, orderBy:{ createdAt:'desc' }, select:{ id:true,name:true,email:true,role:true,avatar:true,isBlocked:true,isMuted:true,blockReason:true,muteReason:true,blockedAt:true,blockedBy:true,lastLoginAt:true,createdAt:true,_count:{ select:{ posts:true,comments:true } } } }),
      db.user.count({ where })
    ])
    return Response.json({ users, total, pages: Math.ceil(total/limit) })
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return Response.json({ error: 'Unauthorized' }, { status: 401 })
    return Response.json({ users: [], total: 0, pages: 0 })
  }
}
