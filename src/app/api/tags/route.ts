import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { slugify } from '@/lib/utils'

export async function GET() {
  try {
    const tags = await db.tag.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { posts: true } } } })
    return Response.json({ tags })
  } catch { return Response.json({ tags: [] }) }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin()
    const { name } = await req.json()
    if (!name) return Response.json({ error: 'Name required' }, { status: 400 })
    const slug = slugify(name)
    const existing = await db.tag.findUnique({ where: { slug } }).catch(() => null)
    if (existing) return Response.json({ tag: existing })
    const tag = await db.tag.create({ data: { name, slug } })
    return Response.json({ tag }, { status: 201 })
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return Response.json({ error: 'Unauthorized' }, { status: 401 })
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}
