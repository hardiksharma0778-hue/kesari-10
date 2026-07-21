// @ts-nocheck
import { db } from '@/lib/db'
import AdminTopbar from '@/components/admin/AdminTopbar'
import CategoriesManager from '@/components/admin/CategoriesManager'
export const dynamic = 'force-dynamic'
export default async function CategoriesPage() {
  const categories = await db.category.findMany({
    orderBy: [{ order: 'asc' }, { name: 'asc' }],
    include: {
      _count: { select: { posts: true } },
      children: {
        include: {
          _count: { select: { posts: true } },
          children: { include: { _count: { select: { posts: true } } } }
        }
      }
    }
  }).catch(() => [])
  const roots = categories.filter((c: any) => !c.parentId)
  return (
    <>
      <AdminTopbar title="Categories" subtitle="Hierarchical category tree — unlimited depth" />
      <div className="p-7"><CategoriesManager roots={roots} allCategories={categories} /></div>
    </>
  )
}
