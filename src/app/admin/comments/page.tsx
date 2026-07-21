// @ts-nocheck
import { db } from '@/lib/db'
import AdminTopbar from '@/components/admin/AdminTopbar'
import CommentsManager from '@/components/admin/CommentsManager'
export const dynamic = 'force-dynamic'
export default async function CommentsPage({ searchParams }: any) {
  const { status, page = '1' } = await searchParams
  const pageNum = parseInt(page), limit = 20
  const where: any = {}
  if (status) where.status = status
  const [comments, total] = await Promise.all([
    db.comment.findMany({ where, skip: (pageNum-1)*limit, take: limit, orderBy: { createdAt: 'desc' }, include: { user: { select: { id:true, name:true, email:true } }, post: { select: { id:true, title:true, slug:true } } } }).catch(() => []),
    db.comment.count({ where }).catch(() => 0)
  ])
  return (<><AdminTopbar title="Comment Moderation" subtitle={`${total} total`}/><div className="p-7"><CommentsManager comments={comments} total={total} page={pageNum} pages={Math.ceil(total/limit)} currentStatus={status}/></div></>)
}
