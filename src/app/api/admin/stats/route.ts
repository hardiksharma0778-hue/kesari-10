import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
export async function GET() {
  try {
    await requireAdmin()
    const [totalPosts, publishedPosts, totalUsers, totalComments, pendingComments] = await Promise.all([
      db.post.count().catch(() => 0), db.post.count({ where: { status: 'PUBLISHED' } }).catch(() => 0),
      db.user.count().catch(() => 0), db.comment.count().catch(() => 0),
      db.comment.count({ where: { status: 'PENDING' } }).catch(() => 0),
    ])
    return Response.json({ totalPosts, publishedPosts, totalUsers, totalComments, pendingComments })
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return Response.json({ error: 'Unauthorized' }, { status: 401 })
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}
