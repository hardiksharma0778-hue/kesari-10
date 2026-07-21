import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import PublicHeader from '@/components/layout/PublicHeader'
import PublicFooter from '@/components/layout/PublicFooter'

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [breakingNews, user] = await Promise.all([
    db.breakingNews.findMany({ where: { isActive: true }, orderBy: { order: 'asc' }, take: 10 }).catch(() => []),
    getSession().catch(() => null)
  ])

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <PublicHeader breakingNews={breakingNews ?? []} initialUser={user} />
      <main
        className="flex-1 relative"
        style={{
          backgroundImage: "url('/images/kesari-bg.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          backgroundAttachment: 'fixed',
        }}
      >
        <div className="absolute inset-0 bg-white/80 pointer-events-none"/>
        <div className="relative z-10">{children}</div>
      </main>
      <PublicFooter />
    </div>
  )
}
