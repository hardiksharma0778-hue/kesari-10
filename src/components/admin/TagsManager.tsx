'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, X } from 'lucide-react'
import toast from 'react-hot-toast'

export default function TagsManager({ tags }: { tags: any[] }) {
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function add() {
    if (!name.trim()) return
    setLoading(true)
    const res = await fetch('/api/tags', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: name.trim() }) })
    if (res.ok) { toast.success('Tag created'); setName(''); router.refresh() } else toast.error('Failed')
    setLoading(false)
  }

  async function del(id: string) {
    const res = await fetch(`/api/tags/${id}`, { method: 'DELETE' })
    if (res.ok) { toast.success('Tag deleted'); router.refresh() } else toast.error('Failed')
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="bg-white rounded-xl border border-[#E8E0D5] p-5">
        <h3 className="font-bold text-gray-800 mb-4">New Tag</h3>
        <div className="flex gap-3">
          <input value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')add()}} placeholder="Tag name..." className="flex-1 border border-[#E0D8CE] rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[#F6A84B] focus:ring-2 focus:ring-[#F6A84B]/15"/>
          <button onClick={add} disabled={loading||!name.trim()} className="flex items-center gap-2 px-5 py-2.5 bg-[#F6A84B] hover:bg-[#E07A00] text-white text-sm font-bold rounded-lg disabled:opacity-50 transition-colors"><Plus size={15}/>Add Tag</button>
        </div>
      </div>
      <div className="bg-white rounded-xl border border-[#E8E0D5] p-5">
        <h3 className="font-bold text-gray-800 mb-4">All Tags ({tags.length})</h3>
        <div className="flex flex-wrap gap-2">
          {tags.map(tag => (
            <div key={tag.id} className="flex items-center gap-2 bg-gray-50 border border-[#E0D8CE] rounded-full px-3 py-1.5">
              <span className="text-sm font-semibold text-gray-700">#{tag.name}</span>
              <span className="text-xs text-gray-400 bg-gray-200 px-1.5 py-0.5 rounded-full">{tag._count.posts}</span>
              <button onClick={()=>del(tag.id)} className="text-gray-400 hover:text-red-500 transition-colors"><X size={13}/></button>
            </div>
          ))}
          {tags.length === 0 && <p className="text-gray-400 text-sm">कोई tag नहीं।</p>}
        </div>
      </div>
    </div>
  )
}
