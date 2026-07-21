import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import PostForm from '@/components/admin/PostForm'
import AdminTopbar from '@/components/admin/AdminTopbar'

export const dynamic = 'force-dynamic'

export default async function CreatePostPage() {
  const [categories, tags, user] = await Promise.all([
    db.category.findMany({ orderBy: { name: 'asc' } }).catch(() => []),
    db.tag.findMany({ orderBy: { name: 'asc' } }).catch(() => []),
    getSession().catch(() => null),
  ])

  return (
    <>
      <AdminTopbar title="Create Post" subtitle="नया आर्टिकल, वीडियो या गैलरी बनाएं" />
      <div className="p-7">
        <PostForm categories={categories ?? []} tags={tags ?? []} author={user} />
      </div>
    </>
  )
}
