import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin()
    const { id } = await params
    const data = await req.json()
    const item = await db.breakingNews.update({ where: { id }, data })
    return Response.json({ item })
  } catch { return Response.json({ error: 'Server error' }, { status: 500 }) }
}
export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin()
    const { id } = await params
    await db.breakingNews.delete({ where: { id } })
    return Response.json({ success: true })
  } catch { return Response.json({ error: 'Server error' }, { status: 500 }) }
}
