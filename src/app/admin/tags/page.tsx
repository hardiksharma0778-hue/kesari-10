// @ts-nocheck
import { db } from '@/lib/db'
import AdminTopbar from '@/components/admin/AdminTopbar'
import TagsManager from '@/components/admin/TagsManager'
export const dynamic = 'force-dynamic'
export default async function TagsPage() {
  const tags = await db.tag.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { posts: true } } } }).catch(() => [])
  return (<><AdminTopbar title="Tags" subtitle={`${tags.length} tags`}/><div className="p-7"><TagsManager tags={tags}/></div></>)
}
