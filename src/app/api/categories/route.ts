import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { slugify } from '@/lib/utils'

export async function GET() {
  try {
    const categories = await db.category.findMany({
      where: { parentId: null }, orderBy: { order: 'asc' },
      include: { children: { orderBy: { order: 'asc' }, include: { children: { orderBy: { order: 'asc' }, include: { _count: { select: { posts: true } } } }, _count: { select: { posts: true } } } }, _count: { select: { posts: true } } }
    })
    return Response.json({ categories })
  } catch { return Response.json({ categories: [] }) }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin()
    const body = await req.json()
    const { name, description, color, icon, parentId } = body
    if (!name) return Response.json({ error: 'Name required' }, { status: 400 })
    let slug = slugify(name)
    const existing = await db.category.findUnique({ where: { slug } }).catch(() => null)
    if (existing) slug = `${slug}-${Date.now()}`
    const count = await db.category.count({ where: { parentId: parentId || null } }).catch(() => 0)
    const category = await db.category.create({ data: { name, slug, description, color: color || '#FF9933', icon, parentId: parentId || null, order: count } })
    return Response.json({ category }, { status: 201 })
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return Response.json({ error: 'Unauthorized' }, { status: 401 })
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}
