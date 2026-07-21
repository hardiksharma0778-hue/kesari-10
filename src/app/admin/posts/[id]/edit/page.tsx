// @ts-nocheck
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { notFound } from 'next/navigation'
import PostForm from '@/components/admin/PostForm'
import AdminTopbar from '@/components/admin/AdminTopbar'
export const dynamic = 'force-dynamic'
export default async function EditPostPage({ params }: any) {
  const { id } = await params
  const [post, categories, tags, user] = await Promise.all([
    db.post.findUnique({ where: { id }, include: { tags: { include: { tag: true } } } }).catch(() => null),
    db.category.findMany({ orderBy: { name: 'asc' } }).catch(() => []),
    db.tag.findMany({ orderBy: { name: 'asc' } }).catch(() => []),
    getSession().catch(() => null),
  ])
  if (!post) notFound()
  return (
    <>
      <AdminTopbar title="Edit Post" subtitle={post.title}/>
      <div className="p-7">
        <PostForm post={post} categories={categories ?? []} tags={tags ?? []} author={user}/>
      </div>
    </>
  )
}
