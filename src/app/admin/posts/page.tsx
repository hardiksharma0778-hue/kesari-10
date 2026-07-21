// @ts-nocheck
import { db } from '@/lib/db'
import AdminTopbar from '@/components/admin/AdminTopbar'
import PostsTable from '@/components/admin/PostsTable'
import Link from 'next/link'
import { Plus } from 'lucide-react'
export const dynamic = 'force-dynamic'
export default async function PostsPage({ searchParams }: any) {
  const { status, search, page = '1', category } = await searchParams
  const pageNum = parseInt(page), limit = 15
  const where: any = {}
  if (status) where.status = status
  if (search) where.OR = [{ title: { contains: search } }, { author: { name: { contains: search } } }]
  if (category) where.categoryId = category
  const [posts, total, categories] = await Promise.all([
    db.post.findMany({ where, skip: (pageNum-1)*limit, take: limit, orderBy: { createdAt: 'desc' }, include: { author: { select: { id: true, name: true } }, category: { select: { id: true, name: true, color: true } }, _count: { select: { comments: true } } } }).catch(() => []),
    db.post.count({ where }).catch(() => 0),
    db.category.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }).catch(() => [])
  ])
  return (
    <>
      <AdminTopbar title="All Posts" subtitle={`${total} articles total`}
        action={<Link href="/admin/posts/create" className="flex items-center gap-1.5 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold rounded-lg transition-colors"><Plus size={15}/>नई पोस्ट</Link>}
      />
      <div className="p-7">
        <PostsTable posts={posts} total={total} page={pageNum} pages={Math.ceil(total/limit)} categories={categories} currentStatus={status} currentSearch={search} currentCategory={category}/>
      </div>
    </>
  )
}
