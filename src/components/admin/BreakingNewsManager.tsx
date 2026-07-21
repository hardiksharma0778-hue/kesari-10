'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Trash2, GripVertical } from 'lucide-react'
import toast from 'react-hot-toast'

export default function BreakingNewsManager({ items: initial }: { items: any[] }) {
  const [items, setItems] = useState(initial)
  const [text, setText] = useState('')
  const [loading, setLoading] = useState<string|null>(null)
  const router = useRouter()

  async function add() {
    if (!text.trim()) return
    setLoading('add')
    const res = await fetch('/api/breaking-news', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ text:text.trim() }) })
    if (res.ok) { const { item } = await res.json(); setItems(i=>[item,...i]); setText(''); toast.success('Added') }
    else toast.error('Failed')
    setLoading(null)
  }

  async function toggle(id: string, isActive: boolean) {
    const res = await fetch(`/api/breaking-news/${id}`, { method:'PATCH', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ isActive:!isActive }) })
    if (res.ok) { setItems(items.map(i=>i.id===id?{...i,isActive:!isActive}:i)); toast.success('Updated') }
  }

  async function del(id: string) {
    if (!confirm('Delete this headline?')) return
    const res = await fetch(`/api/breaking-news/${id}`, { method:'DELETE' })
    if (res.ok) { setItems(i=>i.filter(x=>x.id!==id)); toast.success('Deleted') }
  }

  async function updateText(id: string, text: string) {
    await fetch(`/api/breaking-news/${id}`, { method:'PATCH', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ text }) })
  }

  const active = items.filter(i=>i.isActive)

  return (
    <div className="space-y-6">
      {/* Live preview */}
      {active.length > 0 && (
        <div className="bg-[#FFB85C]/90 rounded-xl overflow-hidden border border-orange-200">
          <p className="text-xs font-bold text-orange-900 px-3 pt-2">Live Preview:</p>
          <div className="flex items-center h-10 overflow-hidden">
            <div className="bg-red-600 text-white text-[11px] font-black px-3 h-full flex items-center whitespace-nowrap">⚡ BREAKING</div>
            <div className="w-0 h-0 border-t-[20px] border-b-[20px] border-l-[10px] border-t-transparent border-b-transparent border-l-red-600"/>
            <div className="flex-1 overflow-hidden">
              <div className="ticker-animate inline-flex whitespace-nowrap">
                {[...active,...active].map((item,i) => <span key={i} className="inline-flex items-center gap-4 px-6 text-sm font-semibold text-gray-800">{item.text} <span className="text-[#000080] font-black">◆</span></span>)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add new */}
      <div className="bg-white rounded-xl border border-[#E8E0D5] p-5">
        <h3 className="font-bold text-gray-800 mb-4">New Breaking Headline</h3>
        <div className="flex gap-3">
          <input value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')add()}} placeholder="Breaking news headline..." className="flex-1 border border-[#E0D8CE] rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[#F6A84B] focus:ring-2 focus:ring-[#F6A84B]/15"/>
          <button onClick={add} disabled={loading==='add'||!text.trim()} className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-lg disabled:opacity-50 transition-colors"><Plus size={15}/>Add</button>
        </div>
      </div>

      {/* List */}
      <div className="bg-white rounded-xl border border-[#E8E0D5] overflow-hidden">
        <div className="px-5 py-3 border-b border-[#EDE8E0] flex items-center justify-between bg-[#FDFAF5]">
          <h3 className="font-bold text-gray-800">All Headlines</h3>
          <span className="text-xs text-gray-500">{active.length} active / {items.length} total</span>
        </div>
        <div className="divide-y divide-[#F5F0EA]">
          {items.map(item => (
            <div key={item.id} className="px-4 py-3 flex items-center gap-3 hover:bg-orange-50/30 transition-colors">
              <GripVertical size={16} className="text-gray-300 flex-shrink-0 cursor-grab"/>
              <div className="flex-1">
                <input defaultValue={item.text} onBlur={e=>updateText(item.id,e.target.value)} className="w-full text-sm text-gray-800 bg-transparent border-b border-transparent hover:border-[#E0D8CE] focus:border-[#F6A84B] outline-none py-0.5 transition-colors"/>
              </div>
              <button onClick={()=>toggle(item.id,item.isActive)} className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${item.isActive?'bg-green-500':'bg-gray-300'}`}>
                <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${item.isActive?'translate-x-5':'translate-x-0.5'}`}/>
              </button>
              <button onClick={()=>del(item.id)} className="w-7 h-7 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-500 flex items-center justify-center transition-colors flex-shrink-0"><Trash2 size={13}/></button>
            </div>
          ))}
          {items.length === 0 && <p className="px-5 py-8 text-center text-gray-400 text-sm">कोई headline नहीं।</p>}
        </div>
      </div>
    </div>
  )
}
