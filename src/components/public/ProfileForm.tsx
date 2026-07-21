'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Save, LogOut } from 'lucide-react'
import toast from 'react-hot-toast'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

export default function ProfileForm({ user }: { user: any }) {
  const router = useRouter()
  const [form, setForm] = useState({ name: user.name, bio: user.bio||'', phone: user.phone||'' })
  const [newPw, setNewPw] = useState('')
  const [loading, setLoading] = useState(false)

  async function save() {
    setLoading(true)
    const body: any = { name: form.name, bio: form.bio, phone: form.phone }
    if (newPw) { if (newPw.length < 8) { toast.error('Password min 8 chars'); setLoading(false); return }; body.password = newPw }
    const res = await fetch(`/api/users/${user.id}`, { method:'PATCH', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) })
    if (res.ok) { toast.success('Profile saved!') } else { toast.error('Failed') }
    setLoading(false)
  }

  async function logout() {
    await fetch('/api/auth/logout', { method:'POST' })
    toast.success('Logged out')
    router.push('/'); router.refresh()
  }

  return (
    <div className="bg-white/97 rounded-2xl border border-[#E8E0D5] shadow-sm overflow-hidden">
      <div className="bg-gradient-to-br from-[#F6A84B]/20 to-transparent p-6 flex items-center gap-4 border-b border-[#EDE8E0]">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#F6A84B] to-[#E07A00] flex items-center justify-center text-white text-2xl font-black">{user.name[0]}</div>
        <div>
          <p className="text-lg font-black text-gray-800">{user.name}</p>
          <p className="text-sm text-gray-500">{user.email}</p>
          <span className="inline-block px-2 py-0.5 bg-orange-100 text-orange-700 text-xs font-bold rounded-full mt-1">{user.role}</span>
        </div>
      </div>
      <div className="p-6 space-y-4">
        <Input label="Full Name" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/>
        <div><label className="block text-xs font-semibold text-gray-600 mb-1.5">Bio</label>
          <textarea value={form.bio} onChange={e=>setForm(f=>({...f,bio:e.target.value}))} rows={3} placeholder="अपने बारे में लिखें..." className="w-full px-3 py-2.5 border border-[#E0D8CE] rounded-lg text-sm outline-none focus:border-[#F6A84B] focus:ring-2 focus:ring-[#F6A84B]/15 resize-none"/></div>
        <Input label="Phone" value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))} placeholder="+91 00000 00000"/>
        <div className="border-t border-[#EDE8E0] pt-4">
          <Input label="New Password (leave blank to keep current)" value={newPw} onChange={e=>setNewPw(e.target.value)} type="password" placeholder="New password..." hint="Min 8 characters"/>
        </div>
        <div className="flex gap-3 pt-2">
          <Button onClick={save} loading={loading} className="flex-1"><Save size={15}/>Save Profile</Button>
          <Button variant="outline" onClick={logout}><LogOut size={15}/>Logout</Button>
        </div>
      </div>
    </div>
  )
}
