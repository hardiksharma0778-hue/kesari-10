'use client'
import { useState } from 'react'
import { ChevronRight, ChevronDown, Plus, Edit, Trash2, FolderPlus } from 'lucide-react'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

const COLORS = ['#FF6B00','#000080','#B8860B','#006B6B','#138808','#7B2D8B','#0F6E56','#3C3489','#854F0B','#C62828','#F6A84B','#1565C0']

interface Cat { id: string; name: string; slug: string; color: string; icon?: string; parentId?: string | null; _count: { posts: number }; children?: Cat[] }

function CategoryRow({ cat, depth = 0, onRefresh }: { cat: Cat; depth?: number; onRefresh: () => void }) {
  const [open, setOpen] = useState(depth === 0)
  const [editing, setEditing] = useState(false)
  const [addingChild, setAddingChild] = useState(false)
  const [name, setName] = useState(cat.name)
  const [color, setColor] = useState(cat.color)
  const [icon, setIcon] = useState(cat.icon || '')
  const [newChild, setNewChild] = useState({ name: '', color: '#F6A84B', icon: '' })
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function save() {
    setLoading(true)
    const res = await fetch(`/api/categories/${cat.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, color, icon }) })
    if (res.ok) { toast.success('Saved'); setEditing(false); onRefresh() } else toast.error('Failed')
    setLoading(false)
  }

  async function del() {
    if (!confirm(`"${cat.name}" और उसकी सभी subcategories डिलीट करें?`)) return
    const res = await fetch(`/api/categories/${cat.id}`, { method: 'DELETE' })
    if (res.ok) { toast.success('Deleted'); onRefresh() } else toast.error('Failed')
  }

  async function addChild() {
    if (!newChild.name.trim()) return
    setLoading(true)
    const res = await fetch('/api/categories', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...newChild, parentId: cat.id }) })
    if (res.ok) { toast.success('Subcategory created'); setAddingChild(false); setNewChild({ name: '', color: '#F6A84B', icon: '' }); onRefresh() } else toast.error('Failed')
    setLoading(false)
  }

  return (
    <div style={{ marginLeft: depth * 24 }} className={depth > 0 ? 'border-l-2 border-dashed border-[#E0D8CE] pl-4 mt-2' : 'mt-2'}>
      <div className="flex items-center gap-2 bg-white rounded-xl border border-[#E8E0D5] px-4 py-3 hover:border-[#F6A84B]/40 transition-all group">
        <button onClick={() => setOpen(!open)} className="text-gray-400 hover:text-gray-600 transition-colors">
          {cat.children && cat.children.length > 0 ? (open ? <ChevronDown size={16}/> : <ChevronRight size={16}/>) : <span className="w-4"/>}
        </button>
        <div className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center text-xs" style={{background:cat.color}}>{cat.icon || '📁'}</div>
        {editing ? (
          <div className="flex-1 flex items-center gap-2 flex-wrap">
            <input value={name} onChange={e=>setName(e.target.value)} className="border border-[#E0D8CE] rounded-lg px-2 py-1 text-sm flex-1 min-w-32 outline-none focus:border-[#F6A84B]"/>
            <input value={icon} onChange={e=>setIcon(e.target.value)} placeholder="Icon (emoji)" className="border border-[#E0D8CE] rounded-lg px-2 py-1 text-sm w-24 outline-none focus:border-[#F6A84B]"/>
            <div className="flex gap-1 flex-wrap">
              {COLORS.map(c => <button key={c} onClick={()=>setColor(c)} className={`w-5 h-5 rounded-full transition-transform hover:scale-110 ${color===c?'ring-2 ring-offset-1 ring-gray-400 scale-110':''}`} style={{background:c}}/>)}
            </div>
            <Button size="sm" onClick={save} loading={loading}>Save</Button>
            <Button size="sm" variant="ghost" onClick={()=>setEditing(false)}>Cancel</Button>
          </div>
        ) : (
          <div className="flex-1 flex items-center gap-3 min-w-0">
            <span className="font-semibold text-gray-800 text-sm">{cat.name}</span>
            <span className="text-xs text-gray-400">{cat._count.posts} posts</span>
          </div>
        )}
        {!editing && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={()=>setAddingChild(!addingChild)} title="Add subcategory" className="w-7 h-7 rounded-lg border border-[#E0D8CE] bg-white hover:bg-green-50 hover:border-green-400 text-gray-400 hover:text-green-600 flex items-center justify-center transition-all"><FolderPlus size={13}/></button>
            <button onClick={()=>setEditing(true)} className="w-7 h-7 rounded-lg border border-[#E0D8CE] bg-white hover:bg-orange-50 hover:border-[#F6A84B] text-gray-400 hover:text-[#F6A84B] flex items-center justify-center transition-all"><Edit size={13}/></button>
            <button onClick={del} className="w-7 h-7 rounded-lg border border-[#E0D8CE] bg-white hover:bg-red-50 hover:border-red-300 text-gray-400 hover:text-red-600 flex items-center justify-center transition-all"><Trash2 size={13}/></button>
          </div>
        )}
      </div>

      {addingChild && (
        <div className="mt-2 ml-6 bg-green-50 rounded-xl border border-green-200 p-4 flex items-center gap-3 flex-wrap">
          <input value={newChild.name} onChange={e=>setNewChild(n=>({...n,name:e.target.value}))} placeholder="Subcategory name..." className="border border-green-300 rounded-lg px-3 py-2 text-sm flex-1 min-w-36 outline-none focus:border-green-500"/>
          <input value={newChild.icon} onChange={e=>setNewChild(n=>({...n,icon:e.target.value}))} placeholder="Icon" className="border border-green-300 rounded-lg px-3 py-2 text-sm w-20 outline-none focus:border-green-500"/>
          <div className="flex gap-1">{COLORS.slice(0,6).map(c=><button key={c} onClick={()=>setNewChild(n=>({...n,color:c}))} className={`w-5 h-5 rounded-full ${newChild.color===c?'ring-2 ring-offset-1 ring-gray-400 scale-110':''}`} style={{background:c}}/>)}</div>
          <Button size="sm" variant="green" onClick={addChild} loading={loading}><Plus size={12}/>Add</Button>
          <Button size="sm" variant="ghost" onClick={()=>setAddingChild(false)}>Cancel</Button>
        </div>
      )}

      {open && cat.children && cat.children.map((child: Cat) => (
        <CategoryRow key={child.id} cat={child} depth={depth + 1} onRefresh={onRefresh}/>
      ))}
    </div>
  )
}

export default function CategoriesManager({ roots, allCategories }: { roots: Cat[]; allCategories: Cat[] }) {
  const router = useRouter()
  const [newRoot, setNewRoot] = useState({ name: '', color: '#F6A84B', icon: '' })
  const [adding, setAdding] = useState(false)
  const [loading, setLoading] = useState(false)

  async function addRoot() {
    if (!newRoot.name.trim()) return
    setLoading(true)
    const res = await fetch('/api/categories', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newRoot) })
    if (res.ok) { toast.success('Category created'); setAdding(false); setNewRoot({ name:'', color:'#F6A84B', icon:'' }); router.refresh() } else toast.error('Failed')
    setLoading(false)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><p className="text-sm text-gray-500">{allCategories.length} total categories</p></div>
        <Button onClick={() => setAdding(!adding)}><Plus size={14}/>New Root Category</Button>
      </div>
      {adding && (
        <div className="bg-orange-50 rounded-xl border border-orange-200 p-5 mb-6 flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-40"><label className="block text-xs font-semibold text-gray-600 mb-1.5">Category Name</label>
            <input value={newRoot.name} onChange={e=>setNewRoot(n=>({...n,name:e.target.value}))} placeholder="e.g. भारत" className="w-full border border-[#E0D8CE] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#F6A84B]"/></div>
          <div><label className="block text-xs font-semibold text-gray-600 mb-1.5">Icon (emoji)</label>
            <input value={newRoot.icon} onChange={e=>setNewRoot(n=>({...n,icon:e.target.value}))} placeholder="🇮🇳" className="w-20 border border-[#E0D8CE] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#F6A84B]"/></div>
          <div><label className="block text-xs font-semibold text-gray-600 mb-1.5">Color</label>
            <div className="flex gap-1.5">{COLORS.map(c=><button key={c} onClick={()=>setNewRoot(n=>({...n,color:c}))} className={`w-6 h-6 rounded-full transition-transform hover:scale-110 ${newRoot.color===c?'ring-2 ring-offset-1 ring-gray-400 scale-110':''}`} style={{background:c}}/>)}</div></div>
          <Button onClick={addRoot} loading={loading}><Plus size={14}/>Create</Button>
          <Button variant="ghost" onClick={()=>setAdding(false)}>Cancel</Button>
        </div>
      )}
      <div className="space-y-1">
        {roots.map(cat => <CategoryRow key={cat.id} cat={cat} onRefresh={()=>router.refresh()}/>)}
        {roots.length === 0 && <div className="text-center py-16 text-gray-400"><p className="text-lg mb-2">कोई category नहीं।</p><button onClick={()=>setAdding(true)} className="text-[#F6A84B] font-semibold hover:underline">पहली category बनाएं →</button></div>}
      </div>
    </div>
  )
}
