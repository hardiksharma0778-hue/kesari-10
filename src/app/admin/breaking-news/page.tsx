// @ts-nocheck
import { db } from '@/lib/db'
import AdminTopbar from '@/components/admin/AdminTopbar'
import BreakingNewsManager from '@/components/admin/BreakingNewsManager'
export const dynamic = 'force-dynamic'
export default async function BreakingNewsPage() {
  const items = await db.breakingNews.findMany({ orderBy: { order: 'asc' } }).catch(() => [])
  return (<><AdminTopbar title="Breaking News" subtitle="टिकर में चलने वाली हेडलाइंस"/><div className="p-7 max-w-3xl"><BreakingNewsManager items={items}/></div></>)
}
