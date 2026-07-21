import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin()
    const { id } = await params
    await db.tag.delete({ where: { id } })
    return Response.json({ success: true })
  } catch { return Response.json({ error: 'Server error' }, { status: 500 }) }
}
