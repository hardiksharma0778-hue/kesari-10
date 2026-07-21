'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Edit, Trash2, Pause, Play, ExternalLink, MousePointerClick, Eye } from 'lucide-react'
import toast from 'react-hot-toast'
import Image from 'next/image'

const POSITIONS = [
  { value: 'TOP_LEADERBOARD',   label: 'Top Leaderboard (728×90)',       w: 728, h: 90  },
  { value: 'BELOW_NAV',         label: 'Below Navigation (728×90)',       w: 728, h: 90  },
  { value: 'LEFT_SIDEBAR',      label: 'Left Sidebar (160×600)',          w: 160, h: 600 },
  { value: 'RIGHT_SIDEBAR',     label: 'Right Sidebar (160×600)',         w: 160, h: 600 },
  { value: 'BETWEEN_ARTICLES',  label: 'Between Articles (728×90)',       w: 728, h: 90  },
  { value: 'INSIDE_ARTICLE',    label: 'Inside Article (468×60)',         w: 468, h: 60  },
  { value: 'FOOTER_BANNER',     label: 'Footer Banner (728×90)',          w: 728, h: 90  },
]

const STATUS_COLORS: Record<string,string> = {
  ACTIVE: 'bg-green-100 text-green-800',
  PAUSED: 'bg-yellow-100 text-yellow-800',
  EXPIRED: 'bg-red-100 text-red-800',
  DRAFT: 'bg-gray-100 text-gray-700',
}

const emptyForm = { title: '', imageUrl: '', redirectUrl: '', position: 'TOP_LEADERBOARD', priority: 0, status: 'ACTIVE', startDate: '', endDate: '' }

export default function AdsManager({ ads: initial }: { ads: any[] }) {
  const router = useRouter()
  const [ads, setAds] = useState(initial)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string|null>(null)
  const [form, setForm] = useState<any>(emptyForm)
  const [loading, setLoading] = useState(false)

  function openCreate() { setForm(emptyForm); setEditingId(null); setShowForm(true) }
  function openEdit(ad: any) {
    setForm({
      title: ad.title, imageUrl: ad.imageUrl, redirectUrl: ad.redirectUrl,
      position: ad.position, priority: ad.priority, status: ad.status,
      startDate: ad.startDate ? new Date(ad.startDate).toISOString().slice(0,10) : '',
      endDate: ad.endDate ? new Date(ad.endDate).toISOString().slice(0,10) : '',
    })
    setEditingId(ad.id)
    setShowForm(true)
  }

  async function save() {
    if (!form.title || !form.imageUrl || !form.redirectUrl) { toast.error('Title, Image URL, Redirect URL ज़रूरी हैं'); return }
    setLoading(true)
    try {
      const body = { ...form, priority: parseInt(form.priority) || 0, startDate: form.startDate || null, endDate: form.endDate || null }
      const url = editingId ? `/api/advertisements/${editingId}` : '/api/advertisements'
      const method = editingId ? 'PATCH' : 'POST'
      const res = await fetch(url, { method, headers: {'Content-Type':'application/json'}, body: JSON.stringify(body) })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error || 'Error'); return }
      toast.success(editingId ? 'Advertisement updated!' : 'Advertisement created!')
      setShowForm(false)
      router.refresh()
    } finally { setLoading(false) }
  }

  async function toggleStatus(ad: any) {
    const newStatus = ad.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE'
    const res = await fetch(`/api/advertisements/${ad.id}`, { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ status: newStatus }) })
    if (res.ok) { toast.success(`Ad ${newStatus.toLowerCase()}`); router.refresh() } else toast.error('Failed')
  }

  async function deleteAd(id: string, title: string) {
    if (!confirm(`"${title}" delete करें?`)) return
    const res = await fetch(`/api/advertisements/${id}`, { method: 'DELETE' })
    if (res.ok) { toast.success('Deleted'); router.refresh() } else toast.error('Failed')
  }

  const groupedAds: Record<string, any[]> = {}
  initial.forEach(ad => {
    if (!groupedAds[ad.position]) groupedAds[ad.position] = []
    groupedAds[ad.position].push(ad)
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="grid grid-cols-4 gap-4 text-center">
          {[['Total', initial.length, 'text-gray-800'], ['Active', initial.filter(a=>a.status==='ACTIVE').length, 'text-green-600'], ['Paused', initial.filter(a=>a.status==='PAUSED').length, 'text-yellow-600'], ['Total Clicks', initial.reduce((s,a)=>s+a.clicks,0), 'text-blue-600']].map(([l,v,c]) => (
            <div key={l} className="bg-white rounded-xl border border-[#E8E0D5] px-6 py-3">
              <p className={`text-2xl font-black ${c}`}>{v}</p>
              <p className="text-xs text-gray-500">{l}</p>
            </div>
          ))}
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl transition-colors">
          <Plus size={16}/>New Advertisement
        </button>
      </div>

      {/* Create/Edit Form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-[#E8E0D5] shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4 flex items-center justify-between">
            <h3 className="font-black text-white text-lg">{editingId ? 'Edit Advertisement' : 'Create New Advertisement'}</h3>
            <button onClick={()=>setShowForm(false)} className="text-white/80 hover:text-white">✕</button>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">Advertisement Title *</label>
              <input value={form.title} onChange={e=>setForm((f:any)=>({...f,title:e.target.value}))} placeholder="e.g. Diwali Sale Banner" className="w-full border border-[#E0D8CE] rounded-lg px-3 py-2.5 text-sm outline-none focus:border-orange-400"/>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">Position *</label>
              <select value={form.position} onChange={e=>setForm((f:any)=>({...f,position:e.target.value}))} className="w-full border border-[#E0D8CE] rounded-lg px-3 py-2.5 text-sm bg-white outline-none focus:border-orange-400">
                {POSITIONS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-600 mb-1.5">Image URL * <span className="text-gray-400 font-normal">(direct link to advertisement image)</span></label>
              <input value={form.imageUrl} onChange={e=>setForm((f:any)=>({...f,imageUrl:e.target.value}))} placeholder="https://example.com/banner.jpg" className="w-full border border-[#E0D8CE] rounded-lg px-3 py-2.5 text-sm outline-none focus:border-orange-400" style={{direction:'ltr'}}/>
              {form.imageUrl && (
                <div className="mt-2 relative h-16 rounded-lg overflow-hidden border border-gray-200">
                  <Image src={form.imageUrl} alt="Preview" fill className="object-contain" unoptimized/>
                </div>
              )}
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-600 mb-1.5">Redirect URL * <span className="text-gray-400 font-normal">(where clicking the ad goes)</span></label>
              <input value={form.redirectUrl} onChange={e=>setForm((f:any)=>({...f,redirectUrl:e.target.value}))} placeholder="https://advertiser-website.com" className="w-full border border-[#E0D8CE] rounded-lg px-3 py-2.5 text-sm outline-none focus:border-orange-400" style={{direction:'ltr'}}/>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">Priority <span className="text-gray-400 font-normal">(higher = shown first)</span></label>
              <input type="number" value={form.priority} onChange={e=>setForm((f:any)=>({...f,priority:e.target.value}))} min="0" max="100" className="w-full border border-[#E0D8CE] rounded-lg px-3 py-2.5 text-sm outline-none focus:border-orange-400"/>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">Status</label>
              <select value={form.status} onChange={e=>setForm((f:any)=>({...f,status:e.target.value}))} className="w-full border border-[#E0D8CE] rounded-lg px-3 py-2.5 text-sm bg-white outline-none focus:border-orange-400">
                <option value="ACTIVE">🟢 Active — Show immediately</option>
                <option value="PAUSED">🟡 Paused</option>
                <option value="DRAFT">⚪ Draft</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">Start Date <span className="text-gray-400 font-normal">(optional)</span></label>
              <input type="date" value={form.startDate} onChange={e=>setForm((f:any)=>({...f,startDate:e.target.value}))} className="w-full border border-[#E0D8CE] rounded-lg px-3 py-2.5 text-sm outline-none focus:border-orange-400"/>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">End Date <span className="text-gray-400 font-normal">(optional)</span></label>
              <input type="date" value={form.endDate} onChange={e=>setForm((f:any)=>({...f,endDate:e.target.value}))} className="w-full border border-[#E0D8CE] rounded-lg px-3 py-2.5 text-sm outline-none focus:border-orange-400"/>
            </div>
          </div>
          <div className="px-6 pb-6 flex gap-3">
            <button onClick={save} disabled={loading} className="flex items-center gap-2 px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl disabled:opacity-50 transition-colors">
              {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <Plus size={15}/>}
              {editingId ? 'Update Advertisement' : 'Create Advertisement'}
            </button>
            <button onClick={()=>setShowForm(false)} className="px-6 py-2.5 border border-gray-200 bg-white text-gray-600 font-semibold rounded-xl hover:bg-gray-50 transition-colors">Cancel</button>
          </div>
        </div>
      )}

      {/* Ads by position */}
      {POSITIONS.map(pos => {
        const posAds = initial.filter(a => a.position === pos.value)
        return (
          <div key={pos.value} className="bg-white rounded-xl border border-[#E8E0D5] overflow-hidden">
            <div className="px-5 py-3 bg-[#FDFAF5] border-b border-[#EDE8E0] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-gray-800">{pos.label}</h3>
                <p className="text-xs text-gray-500">{posAds.length} advertisements</p>
              </div>
              <button onClick={()=>{ setForm({...emptyForm, position: pos.value}); setEditingId(null); setShowForm(true) }} className="text-xs text-orange-500 font-semibold hover:underline flex items-center gap-1">
                <Plus size={13}/>Add
              </button>
            </div>
            {posAds.length > 0 ? (
              <div className="divide-y divide-[#F5F0EA]">
                {posAds.map(ad => (
                  <div key={ad.id} className="px-5 py-4 flex items-center gap-4 hover:bg-orange-50/30 transition-colors">
                    {ad.imageUrl && (
                      <div className="w-20 h-12 rounded-lg overflow-hidden flex-shrink-0 border border-gray-100 relative bg-gray-50">
                        <Image src={ad.imageUrl} alt={ad.title} fill className="object-contain" unoptimized/>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 truncate">{ad.title}</p>
                      <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
                        <span className="flex items-center gap-1"><Eye size={10}/>{ad.impressions} impressions</span>
                        <span className="flex items-center gap-1"><MousePointerClick size={10}/>{ad.clicks} clicks</span>
                        {ad.clicks > 0 && ad.impressions > 0 && <span>CTR: {((ad.clicks/ad.impressions)*100).toFixed(2)}%</span>}
                        <a href={ad.redirectUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-orange-500 transition-colors"><ExternalLink size={10}/>URL</a>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${STATUS_COLORS[ad.status]||'bg-gray-100 text-gray-600'}`}>{ad.status}</span>
                      <button onClick={()=>toggleStatus(ad)} title={ad.status==='ACTIVE'?'Pause':'Resume'} className="w-7 h-7 rounded-lg border border-[#E0D8CE] bg-white hover:bg-yellow-50 flex items-center justify-center transition-colors">
                        {ad.status==='ACTIVE' ? <Pause size={13} className="text-yellow-600"/> : <Play size={13} className="text-green-600"/>}
                      </button>
                      <button onClick={()=>openEdit(ad)} className="w-7 h-7 rounded-lg border border-[#E0D8CE] bg-white hover:bg-orange-50 flex items-center justify-center transition-colors"><Edit size={13} className="text-orange-500"/></button>
                      <button onClick={()=>deleteAd(ad.id,ad.title)} className="w-7 h-7 rounded-lg border border-[#E0D8CE] bg-white hover:bg-red-50 flex items-center justify-center transition-colors"><Trash2 size={13} className="text-red-500"/></button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="px-5 py-6 text-sm text-gray-400 text-center">इस position पर कोई advertisement नहीं।</p>
            )}
          </div>
        )
      })}
    </div>
  )
}
