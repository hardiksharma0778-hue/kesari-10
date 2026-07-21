'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Shield, Ban, Volume2, VolumeX, Trash2, Edit, Key, UserCheck, Search, Plus, ChevronDown } from 'lucide-react'
import toast from 'react-hot-toast'
import { timeAgo } from '@/lib/utils'

const FILTERS = [['','All'],['admin','Admins'],['reader','Readers'],['blocked','Blocked'],['muted','Muted']]
const ROLE_COLORS: Record<string,string> = { SUPER_ADMIN:'bg-orange-100 text-orange-800', ADMIN:'bg-blue-100 text-blue-800', READER:'bg-gray-100 text-gray-600' }

export default function UsersManager({ users, total, page, pages, currentFilter, currentSearch, me }: any) {
  const router = useRouter()
  const isSuperAdmin = me.role === 'SUPER_ADMIN'
  const [search, setSearch] = useState(currentSearch || '')
  const [loading, setLoading] = useState<string|null>(null)
  const [showCreateAdmin, setShowCreateAdmin] = useState(false)
  const [adminForm, setAdminForm] = useState({ name:'', email:'', password:'', role:'ADMIN' })

  function nav(params: Record<string,string|undefined>) {
    const sp = new URLSearchParams()
    const cur: Record<string,string|undefined> = { filter:currentFilter, search:currentSearch, ...params }
    Object.entries(cur).forEach(([k,v])=>{ if(v) sp.set(k,v) })
    router.push('/admin/users?' + sp.toString())
  }

  async function patchUser(id: string, data: any, msg: string) {
    setLoading(id)
    const res = await fetch(`/api/users/${id}`, { method:'PATCH', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data) })
    if (res.ok) { toast.success(msg); router.refresh() } else { const d=await res.json(); toast.error(d.error||'Failed') }
    setLoading(null)
  }

  async function deleteUser(id: string, name: string) {
    if (!confirm(`"${name}" को permanently delete करें? यह undo नहीं हो सकता।`)) return
    setLoading('del'+id)
    const res = await fetch(`/api/users/${id}`, { method:'DELETE' })
    if (res.ok) { toast.success('User deleted'); router.refresh() } else { const d=await res.json(); toast.error(d.error||'Failed') }
    setLoading(null)
  }

  async function createAdmin() {
    if (!adminForm.name || !adminForm.email || !adminForm.password) { toast.error('All fields required'); return }
    setLoading('create')
    const res = await fetch('/api/users/create-admin', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(adminForm) })
    const data = await res.json()
    if (res.ok) { toast.success(`Admin "${data.user.name}" created!`); setShowCreateAdmin(false); setAdminForm({name:'',email:'',password:'',role:'ADMIN'}); router.refresh() }
    else toast.error(data.error || 'Failed')
    setLoading(null)
  }

  async function blockUser(user: any) {
    const reason = prompt(`Block reason for "${user.name}":`)
    if (reason === null) return
    await patchUser(user.id, { isBlocked: true, blockReason: reason || 'Blocked by admin' }, `${user.name} blocked`)
  }

  async function resetPassword(user: any) {
    const newPw = prompt(`New password for "${user.name}" (min 8 chars):`)
    if (!newPw) return
    if (newPw.length < 8) { toast.error('Password must be at least 8 characters'); return }
    await patchUser(user.id, { password: newPw }, 'Password reset')
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-52">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
          <input value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')nav({search,page:undefined})}} placeholder="नाम या ईमेल खोजें..." className="w-full pl-8 pr-4 py-2 border border-[#E0D8CE] rounded-lg text-sm outline-none focus:border-[#F6A84B]"/>
        </div>
        {FILTERS.map(([v,l])=>(
          <Link key={v} href={`/admin/users${v?'?filter='+v:''}`}
            className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-all ${currentFilter===(v||undefined)?'bg-[#F6A84B] text-white border-transparent':'bg-white text-gray-600 border-[#E0D8CE] hover:border-[#F6A84B]'}`}>{l}</Link>
        ))}
        {isSuperAdmin && (
          <button onClick={()=>setShowCreateAdmin(!showCreateAdmin)} className="flex items-center gap-2 px-4 py-2 bg-[#138808] hover:bg-[#0C6606] text-white text-sm font-bold rounded-lg transition-colors ml-auto">
            <Plus size={15}/>Create Admin
          </button>
        )}
      </div>

      {/* Create Admin form */}
      {showCreateAdmin && isSuperAdmin && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-5 space-y-4">
          <h3 className="font-bold text-gray-800 flex items-center gap-2"><Shield size={16} className="text-green-600"/>Create New Admin</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Full Name *</label>
              <input value={adminForm.name} onChange={e=>setAdminForm(f=>({...f,name:e.target.value}))} placeholder="Admin Name" className="w-full border border-green-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-green-500"/>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Email *</label>
              <input value={adminForm.email} onChange={e=>setAdminForm(f=>({...f,email:e.target.value}))} type="email" placeholder="admin@kesarinews.com" className="w-full border border-green-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-green-500" style={{direction:'ltr'}}/>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Password *</label>
              <input value={adminForm.password} onChange={e=>setAdminForm(f=>({...f,password:e.target.value}))} type="password" placeholder="Min 8 characters" className="w-full border border-green-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-green-500"/>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Role</label>
              <select value={adminForm.role} onChange={e=>setAdminForm(f=>({...f,role:e.target.value}))} className="w-full border border-green-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-green-500 bg-white">
                <option value="ADMIN">Admin</option>
                <option value="SUPER_ADMIN">Super Admin</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={createAdmin} disabled={loading==='create'} className="flex items-center gap-2 px-5 py-2 bg-green-700 hover:bg-green-800 text-white text-sm font-bold rounded-lg disabled:opacity-50 transition-colors">
              {loading==='create'?<span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>:<Plus size={14}/>}Create Admin
            </button>
            <button onClick={()=>setShowCreateAdmin(false)} className="px-5 py-2 border border-green-300 bg-white text-green-700 text-sm font-semibold rounded-lg hover:bg-green-50 transition-colors">Cancel</button>
          </div>
        </div>
      )}

      {/* Users list */}
      <div className="space-y-3">
        {users.map((user: any) => (
          <div key={user.id} className="bg-white rounded-xl border border-[#E8E0D5] p-4 hover:border-[#F6A84B]/30 transition-all">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#F6A84B] to-[#E07A00] flex items-center justify-center text-white text-sm font-black flex-shrink-0">
                {user.name.split(' ').map((w:string)=>w[0]).join('').slice(0,2)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="font-bold text-gray-800">{user.name}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${ROLE_COLORS[user.role]||'bg-gray-100 text-gray-600'}`}>{user.role}</span>
                  {user.isBlocked && <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-[10px] font-bold">🚫 BLOCKED</span>}
                  {user.isMuted && <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full text-[10px] font-bold">🔇 MUTED</span>}
                  {user.id === me.id && <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-[10px] font-bold">YOU</span>}
                </div>
                <p className="text-xs text-gray-500 mb-1">{user.email}</p>
                <div className="flex flex-wrap gap-3 text-xs text-gray-400">
                  <span>Joined: {new Date(user.createdAt).toLocaleDateString()}</span>
                  <span>Last Login: {user.lastLoginAt ? timeAgo(user.lastLoginAt) : 'Never'}</span>
                  <span>📰 {user._count.posts} posts</span>
                  <span>💬 {user._count.comments} comments</span>
                </div>
                {user.isBlocked && user.blockReason && <p className="text-xs text-red-600 mt-1">Block reason: {user.blockReason} — by {user.blockedBy}</p>}
                {user.isMuted && user.muteReason && <p className="text-xs text-yellow-700 mt-1">Mute reason: {user.muteReason}</p>}
              </div>
              <div className="flex flex-wrap gap-1.5 justify-end">
                {user.isBlocked ? (
                  <button onClick={()=>patchUser(user.id,{isBlocked:false},'User unblocked')} disabled={loading===user.id} className="flex items-center gap-1 px-3 py-1.5 bg-green-50 hover:bg-green-100 border border-green-300 text-green-700 text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"><UserCheck size={12}/>Unblock</button>
                ) : (
                  <button onClick={()=>blockUser(user)} disabled={loading===user.id||user.id===me.id} className="flex items-center gap-1 px-3 py-1.5 bg-red-50 hover:bg-red-100 border border-red-300 text-red-700 text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"><Ban size={12}/>Block</button>
                )}
                {user.isMuted ? (
                  <button onClick={()=>patchUser(user.id,{isMuted:false},'User unmuted')} disabled={loading===user.id} className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-300 text-blue-700 text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"><Volume2 size={12}/>Unmute</button>
                ) : (
                  <button onClick={()=>{const r=prompt(`Mute reason for "${user.name}":`);if(r!==null)patchUser(user.id,{isMuted:true,muteReason:r||'Muted by admin'},'User muted')}} disabled={loading===user.id||user.id===me.id} className="flex items-center gap-1 px-3 py-1.5 bg-yellow-50 hover:bg-yellow-100 border border-yellow-300 text-yellow-700 text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"><VolumeX size={12}/>Mute</button>
                )}
                <button onClick={()=>resetPassword(user)} disabled={!isSuperAdmin&&user.id!==me.id} className="flex items-center gap-1 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-600 text-xs font-semibold rounded-lg transition-colors disabled:opacity-30"><Key size={12}/>Reset PW</button>
                {isSuperAdmin && user.id !== me.id && user.role !== 'SUPER_ADMIN' && (
                  <button onClick={()=>{const r=prompt('New role (READER/ADMIN/SUPER_ADMIN):');if(r&&['READER','ADMIN','SUPER_ADMIN'].includes(r.toUpperCase()))patchUser(user.id,{role:r.toUpperCase()},`Role changed to ${r}`)}} className="flex items-center gap-1 px-3 py-1.5 bg-purple-50 hover:bg-purple-100 border border-purple-300 text-purple-700 text-xs font-semibold rounded-lg transition-colors"><ChevronDown size={12}/>Role</button>
                )}
                {isSuperAdmin && user.id !== me.id && (
                  <button onClick={()=>deleteUser(user.id,user.name)} disabled={loading==='del'+user.id} className="flex items-center gap-1 px-3 py-1.5 bg-red-50 hover:bg-red-100 border border-red-300 text-red-700 text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"><Trash2 size={12}/>Delete</button>
                )}
              </div>
            </div>
          </div>
        ))}
        {users.length === 0 && <div className="text-center py-16 text-gray-400">कोई user नहीं मिला</div>}
      </div>

      {pages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({length:pages},(_,i)=>i+1).map(p=>(
            <Link key={p} href={`/admin/users?page=${p}${currentFilter?'&filter='+currentFilter:''}${currentSearch?'&search='+currentSearch:''}`}
              className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-semibold border transition-colors ${page===p?'bg-[#F6A84B] text-white border-transparent':'bg-white border-[#E0D8CE] text-gray-600 hover:border-[#F6A84B]'}`}>{p}</Link>
          ))}
        </div>
      )}
    </div>
  )
}
