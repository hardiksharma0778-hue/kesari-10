import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
export async function GET() {
  try {
    const items = await db.breakingNews.findMany({ where: { isActive: true }, orderBy: { order: 'asc' } })
    return Response.json({ items })
  } catch { return Response.json({ items: [] }) }
}
export async function POST(req: NextRequest) {
  try {
    await requireAdmin()
    const { text } = await req.json()
    if (!text?.trim()) return Response.json({ error: 'Text required' }, { status: 400 })
    const count = await db.breakingNews.count().catch(() => 0)
    const item = await db.breakingNews.create({ data: { text: text.trim(), order: count } })
    return Response.json({ item }, { status: 201 })
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return Response.json({ error: 'Unauthorized' }, { status: 401 })
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}
