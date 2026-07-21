// @ts-nocheck
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import AdminTopbar from '@/components/admin/AdminTopbar'
import Link from 'next/link'
import { Users, MessageCircle, Shield, Ban } from 'lucide-react'
export const dynamic = 'force-dynamic'
export default async function ModerationPage() {
  const [pendingComments, blockedUsers, mutedUsers, totalUsers, recentBlocked, pendingList] = await Promise.all([
    db.comment.count({ where:{ status:'PENDING' } }).catch(() => 0),
    db.user.count({ where:{ isBlocked:true } }).catch(() => 0),
    db.user.count({ where:{ isMuted:true } }).catch(() => 0),
    db.user.count().catch(() => 0),
    db.user.findMany({ where:{isBlocked:true}, take:5, select:{id:true,name:true,email:true,blockReason:true,blockedAt:true,blockedBy:true} }).catch(() => []),
    db.comment.findMany({ where:{status:'PENDING'}, take:5, include:{user:{select:{name:true}},post:{select:{title:true,slug:true}}} }).catch(() => [])
  ])
  return (
    <>
      <AdminTopbar title="Moderation Center" subtitle="User activity, blocking, and comment moderation"/>
      <div className="p-7 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[[pendingComments,'Pending Comments','bg-yellow-50','text-yellow-600','/admin/comments?status=PENDING',MessageCircle],[blockedUsers,'Blocked Users','bg-red-50','text-red-600','/admin/users?filter=blocked',Ban],[mutedUsers,'Muted Users','bg-orange-50','text-orange-600','/admin/users?filter=muted',Shield],[totalUsers,'Total Users','bg-blue-50','text-blue-600','/admin/users',Users]].map(([val,label,bg,color,href,Icon]:any)=>(
            <Link key={label} href={href} className={`${bg} rounded-xl border p-4 hover:shadow-sm transition-all`}>
              <Icon size={20} className={`${color} mb-3`}/>
              <p className="text-2xl font-black text-gray-800">{val}</p>
              <p className="text-xs text-gray-500 mt-1">{label}</p>
            </Link>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-[#E8E0D5] overflow-hidden">
            <div className="px-5 py-3 border-b border-[#EDE8E0] flex items-center justify-between"><h3 className="font-bold text-gray-800">Pending Comments</h3><Link href="/admin/comments?status=PENDING" className="text-xs text-orange-500 hover:underline">View All</Link></div>
            <div className="divide-y divide-[#F5F0EA]">
              {pendingList.map((c:any)=>(
                <div key={c.id} className="px-4 py-3">
                  <p className="text-xs font-bold text-gray-700">{c.user?.name}</p>
                  <p className="text-xs text-gray-500 truncate">{c.text}</p>
                  <Link href={`/article/${c.post?.slug}`} target="_blank" className="text-[10px] text-orange-500 hover:underline truncate block">{c.post?.title}</Link>
                </div>
              ))}
              {pendingList.length===0 && <p className="px-4 py-6 text-center text-xs text-gray-400">कोई pending comment नहीं ✓</p>}
            </div>
          </div>
          <div className="bg-white rounded-xl border border-[#E8E0D5] overflow-hidden">
            <div className="px-5 py-3 border-b border-[#EDE8E0] flex items-center justify-between"><h3 className="font-bold text-gray-800">Recently Blocked</h3><Link href="/admin/users?filter=blocked" className="text-xs text-orange-500 hover:underline">View All</Link></div>
            <div className="divide-y divide-[#F5F0EA]">
              {recentBlocked.map((u:any)=>(
                <div key={u.id} className="px-4 py-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600 font-bold text-sm">{u.name[0]}</div>
                  <div><p className="text-sm font-semibold text-gray-800">{u.name}</p><p className="text-xs text-gray-500">{u.blockReason}</p></div>
                </div>
              ))}
              {recentBlocked.length===0 && <p className="px-4 py-6 text-center text-xs text-gray-400">कोई blocked user नहीं ✓</p>}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
