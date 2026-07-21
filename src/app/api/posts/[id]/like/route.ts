import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
export async function POST(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth()
    const { id: postId } = await params
    const existing = await db.postLike.findUnique({ where: { userId_postId: { userId: user.id, postId } } }).catch(() => null)
    if (existing) {
      await db.postLike.delete({ where: { userId_postId: { userId: user.id, postId } } }).catch(() => {})
      return Response.json({ liked: false })
    }
    await db.postLike.create({ data: { userId: user.id, postId } })
    return Response.json({ liked: true })
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return Response.json({ error: 'Login required' }, { status: 401 })
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}
