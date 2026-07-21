import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const position = searchParams.get('position')
    const all = searchParams.get('all') === '1'
    const where: any = {}
    if (!all) { where.status = 'ACTIVE'; if (position) where.position = position }
    else if (position) where.position = position
    const ads = await db.advertisement.findMany({ where, orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }] })
    return Response.json({ ads })
  } catch { return Response.json({ ads: [] }) }
}
export async function POST(req: NextRequest) {
  try {
    await requireAdmin()
    const body = await req.json()
    const { title, imageUrl, redirectUrl, position, width, height, priority, status, startDate, endDate } = body
    if (!title || !imageUrl || !redirectUrl || !position) return Response.json({ error: 'Missing required fields' }, { status: 400 })
    const ad = await db.advertisement.create({ data: { title, imageUrl, redirectUrl, position, width: width || 728, height: height || 90, priority: priority || 0, status: status || 'ACTIVE', startDate: startDate ? new Date(startDate) : null, endDate: endDate ? new Date(endDate) : null } })
    return Response.json({ ad }, { status: 201 })
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return Response.json({ error: 'Unauthorized' }, { status: 401 })
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}
