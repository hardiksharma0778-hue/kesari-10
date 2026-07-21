// @ts-nocheck
import { db } from '@/lib/db'
import AdminTopbar from '@/components/admin/AdminTopbar'
import AdsManager from '@/components/admin/AdsManager'
export const dynamic = 'force-dynamic'
export default async function AdsPage() {
  const ads = await db.advertisement.findMany({
    orderBy: [{ position: 'asc' }, { priority: 'desc' }, { createdAt: 'desc' }]
  }).catch(() => [])
  return (
    <>
      <AdminTopbar title="Advertisement Management" subtitle={`${ads.length} advertisements`}/>
      <div className="p-7"><AdsManager ads={ads ?? []}/></div>
    </>
  )
}
