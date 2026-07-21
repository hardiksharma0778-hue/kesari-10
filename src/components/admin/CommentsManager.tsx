'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, X, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { timeAgo } from '@/lib/utils'
import Link from 'next/link'

const STATUS_TABS = [['','All'],['PENDING','Pending'],['APPROVED','Approved'],['REJECTED','Rejected']]

export default function CommentsManager({ comments, total, page, pages, currentStatus }: any) {
  const router = useRouter()
  const [loading, setLoading] = useState<string|null>(null)

  async function update(id: string, status: string) {
    setLoading(id+status)
    const res = await fetch(`/api/comments/${id}`, { method:'PATCH', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ status }) })
    if (res.ok) { toast.success(`Comment ${status.toLowerCase()}`); router.refresh() } else toast.error('Failed')
    setLoading(null)
  }

  async function del(id: string) {
    if (!confirm('Delete this comment?')) return
    const res = await fetch(`/api/comments/${id}`, { method:'DELETE' })
    if (res.ok) { toast.success('Deleted'); router.refresh() } else toast.error('Failed')
  }

  return (
    <div>
      <div className="flex gap-2 mb-6">
        {STATUS_TABS.map(([v,l])=>(
          <Link key={v} href={`/admin/comments${v?'?status='+v:''}`}
            className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-all ${currentStatus===(v||undefined)?'bg-[#F6A84B] text-white border-transparent':'bg-white text-gray-600 border-[#E0D8CE] hover:border-[#F6A84B]'}`}>{l}</Link>
        ))}
      </div>
      <div className="space-y-3">
        {comments.map((c:any) => (
          <div key={c.id} className="bg-white rounded-xl border border-[#E8E0D5] p-4 hover:border-[#F6A84B]/30 transition-all">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-[#F6A84B] flex items-center justify-center text-white text-sm font-bold flex-shrink-0">{c.user.name[0]}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="font-bold text-sm text-gray-800">{c.user.name}</span>
                  <span className="text-xs text-gray-400">{c.user.email}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ml-auto ${c.status==='APPROVED'?'bg-green-100 text-green-700':c.status==='PENDING'?'bg-yellow-100 text-yellow-700':'bg-red-100 text-red-700'}`}>{c.status}</span>
                </div>
                <p className="text-sm text-gray-700 mb-2">{c.text}</p>
                <div className="flex items-center gap-3 text-xs text-gray-400">
                  <span>{timeAgo(c.createdAt)}</span>
                  {c.post && <Link href={`/article/${c.post.slug}`} target="_blank" className="hover:text-[#F6A84B] truncate max-w-48">📰 {c.post.title}</Link>}
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-3 pt-3 border-t border-[#F5F0EA]">
              {c.status !== 'APPROVED' && <button onClick={()=>update(c.id,'APPROVED')} disabled={!!loading} className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 hover:bg-green-100 border border-green-300 text-green-700 text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"><Check size={12}/>Approve</button>}
              {c.status !== 'REJECTED' && <button onClick={()=>update(c.id,'REJECTED')} disabled={!!loading} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 border border-red-300 text-red-700 text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"><X size={12}/>Reject</button>}
              <button onClick={()=>del(c.id)} className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 hover:bg-red-50 border border-gray-200 hover:border-red-300 text-gray-600 hover:text-red-700 text-xs font-semibold rounded-lg transition-colors"><Trash2 size={12}/>Delete</button>
              <Link href={`/admin/users?search=${encodeURIComponent(c.user.email)}`} className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 hover:bg-orange-50 border border-gray-200 hover:border-[#F6A84B] text-gray-600 hover:text-[#F6A84B] text-xs font-semibold rounded-lg transition-colors">View User</Link>
            </div>
          </div>
        ))}
        {comments.length === 0 && <div className="text-center py-16 text-gray-400"><p>कोई comment नहीं मिला</p></div>}
      </div>
    </div>
  )
}
