'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Edit, Trash2, Eye, ChevronLeft, ChevronRight, Search } from 'lucide-react'
import toast from 'react-hot-toast'
import { timeAgo, STATUS_COLORS, cn } from '@/lib/utils'

interface Post { id: string; title: string; slug: string; status: string; type: string; language: string; views: number; createdAt: string; publishedAt?: string; author: { name: string }; category?: { name: string; color: string } | null; _count: { comments: number } }

export default function PostsTable({ posts, total, page, pages, categories, currentStatus, currentSearch, currentCategory }: { posts: Post[]; total: number; page: number; pages: number; categories: any[]; currentStatus?: string; currentSearch?: string; currentCategory?: string }) {
  const router = useRouter()
  const [search, setSearch] = useState(currentSearch || '')
  const [deleting, setDeleting] = useState<string | null>(null)

  function applyFilter(params: Record<string, string | undefined>) {
    const sp = new URLSearchParams()
    const current: Record<string, string | undefined> = { status: currentStatus, search: currentSearch, category: currentCategory, ...params }
    Object.entries(current).forEach(([k, v]) => { if (v) sp.set(k, v) })
    router.push('/admin/posts?' + sp.toString())
  }

  async function deletePost(id: string, title: string) {
    if (!confirm(`"${title.slice(0, 50)}..." डिलीट करें?`)) return
    setDeleting(id)
    const res = await fetch(`/api/posts/${id}`, { method: 'DELETE' })
    if (res.ok) { toast.success('Post deleted'); router.refresh() }
    else toast.error('Delete failed')
    setDeleting(null)
  }

  const STATUS_OPTS = [['', 'All Status'], ['PUBLISHED', 'Published'], ['DRAFT', 'Draft'], ['REVIEW', 'Under Review'], ['SCHEDULED', 'Scheduled'], ['ARCHIVED', 'Archived']]

  return (
    <div className="bg-white rounded-xl border border-[#E8E0D5] overflow-hidden">
      {/* Toolbar */}
      <div className="px-5 py-3 border-b border-[#EDE8E0] flex flex-wrap items-center gap-3 bg-[#FDFAF5]">
        <div className="relative flex-1 min-w-52">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
          <input value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')applyFilter({search,page:undefined})}} placeholder="पोस्ट खोजें..." className="w-full pl-8 pr-4 py-2 border border-[#E0D8CE] rounded-lg text-sm outline-none focus:border-[#F6A84B]"/>
        </div>
        <select value={currentStatus||''} onChange={e=>applyFilter({status:e.target.value||undefined,page:undefined})} className="border border-[#E0D8CE] rounded-lg px-3 py-2 text-sm bg-white outline-none focus:border-[#F6A84B]">
          {STATUS_OPTS.map(([v,l])=><option key={v} value={v}>{l}</option>)}
        </select>
        <select value={currentCategory||''} onChange={e=>applyFilter({category:e.target.value||undefined,page:undefined})} className="border border-[#E0D8CE] rounded-lg px-3 py-2 text-sm bg-white outline-none focus:border-[#F6A84B]">
          <option value="">All Categories</option>
          {categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <span className="text-xs text-gray-500 ml-auto">{total} posts</span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#EDE8E0] bg-[#FDFAF5]">
              {['Title','Category','Author','Status','Date','Views','Actions'].map(h=>(
                <th key={h} className="text-left text-[11px] font-bold uppercase tracking-wide text-gray-500 px-5 py-3 whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5F0EA]">
            {posts.map(post => (
              <tr key={post.id} className="hover:bg-orange-50/30 transition-colors">
                <td className="px-5 py-3 max-w-xs">
                  <p className="text-sm font-semibold text-gray-800 line-clamp-2">{post.title}</p>
                  <p className="text-[11px] text-gray-400 mt-0.5 font-mono">{post.slug.slice(0,40)}</p>
                </td>
                <td className="px-5 py-3 whitespace-nowrap">
                  {post.category ? <span className="px-2 py-0.5 rounded-full text-[11px] font-bold text-white" style={{background:post.category.color||'#F6A84B'}}>{post.category.name}</span> : <span className="text-gray-400 text-xs">—</span>}
                </td>
                <td className="px-5 py-3 whitespace-nowrap text-sm text-gray-600">{post.author.name}</td>
                <td className="px-5 py-3 whitespace-nowrap">
                  <span className={cn('px-2 py-0.5 rounded-full text-[11px] font-bold', STATUS_COLORS[post.status as keyof typeof STATUS_COLORS]||'bg-gray-100 text-gray-600')}>{post.status}</span>
                </td>
                <td className="px-5 py-3 whitespace-nowrap text-xs text-gray-500">{timeAgo(post.publishedAt||post.createdAt)}</td>
                <td className="px-5 py-3 whitespace-nowrap text-sm text-gray-600">{post.views}</td>
                <td className="px-5 py-3 whitespace-nowrap">
                  <div className="flex items-center gap-1">
                    <Link href={`/article/${post.slug}`} target="_blank" className="w-7 h-7 rounded-lg border border-[#E0D8CE] bg-white hover:bg-green-50 hover:border-green-400 text-gray-500 hover:text-green-700 flex items-center justify-center transition-all"><Eye size={13}/></Link>
                    <Link href={`/admin/posts/${post.id}/edit`} className="w-7 h-7 rounded-lg border border-[#E0D8CE] bg-white hover:bg-orange-50 hover:border-[#F6A84B] text-gray-500 hover:text-[#F6A84B] flex items-center justify-center transition-all"><Edit size={13}/></Link>
                    <button onClick={()=>deletePost(post.id, post.title)} disabled={deleting===post.id} className="w-7 h-7 rounded-lg border border-[#E0D8CE] bg-white hover:bg-red-50 hover:border-red-400 text-gray-500 hover:text-red-600 flex items-center justify-center transition-all disabled:opacity-40">
                      {deleting===post.id ? <span className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin"/> : <Trash2 size={13}/>}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {posts.length === 0 && (
              <tr><td colSpan={7} className="px-5 py-16 text-center text-gray-400">
                <p className="text-lg mb-2">कोई पोस्ट नहीं मिली</p>
                <Link href="/admin/posts/create" className="text-[#F6A84B] text-sm font-semibold hover:underline">पहली पोस्ट बनाएं →</Link>
              </td></tr>
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="px-5 py-3 border-t border-[#EDE8E0] flex items-center justify-between">
          <span className="text-xs text-gray-500">Page {page} of {pages}</span>
          <div className="flex gap-2">
            {page > 1 && <button onClick={()=>applyFilter({page:String(page-1)})} className="w-8 h-8 rounded-lg border border-[#E0D8CE] bg-white hover:bg-orange-50 flex items-center justify-center text-gray-600 hover:text-[#F6A84B] transition-colors"><ChevronLeft size={14}/></button>}
            {page < pages && <button onClick={()=>applyFilter({page:String(page+1)})} className="w-8 h-8 rounded-lg border border-[#E0D8CE] bg-white hover:bg-orange-50 flex items-center justify-center text-gray-600 hover:text-[#F6A84B] transition-colors"><ChevronRight size={14}/></button>}
          </div>
        </div>
      )}
    </div>
  )
}
