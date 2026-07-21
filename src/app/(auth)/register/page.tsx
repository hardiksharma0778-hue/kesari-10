'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Mail, Lock, User, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name:'', email:'', password:'', confirm:'' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError('')
    if (!form.name||!form.email||!form.password) { setError('सभी फ़ील्ड भरें।'); return }
    if (form.password !== form.confirm) { setError('पासवर्ड मेल नहीं खाते।'); return }
    if (form.password.length < 8) { setError('पासवर्ड कम से कम 8 अक्षर का होना चाहिए।'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ name:form.name, email:form.email, password:form.password }) })
      const data = await res.json()
      if (!res.ok) { setError(data.error||'Registration failed'); return }
      toast.success(`स्वागत है, ${data.user.name}! खाता बन गया।`)
      router.push('/'); router.refresh()
    } finally { setLoading(false) }
  }

  return (
    <div className="bg-white/97 rounded-2xl shadow-xl border border-orange-100 overflow-hidden">
      <div className="bg-gradient-to-br from-[#138808] to-[#0C6606] p-6 text-center">
        <Image src="/images/kesari-logo.png" alt="Kesari" width={160} height={80} className="h-12 w-auto mx-auto mb-2 brightness-110"/>
        <p className="text-white/80 text-xs">पाठक समुदाय से जुड़ें</p>
      </div>
      <div className="p-7">
        <h1 className="text-xl font-black text-gray-800 mb-1">नया खाता बनाएं</h1>
        <p className="text-xs text-gray-500 mb-6">केसरी न्यूज़ के 50,000+ पाठकों में शामिल हों</p>
        {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">❌ {error}</div>}
        <form onSubmit={submit} className="space-y-4">
          {[{label:'पूरा नाम',key:'name',type:'text',Icon:User,ph:'आपका नाम'},{label:'ईमेल',key:'email',type:'email',Icon:Mail,ph:'your@email.com'}].map(({label,key,type,Icon,ph})=>(
            <div key={key}>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">{label}</label>
              <div className="relative"><Icon size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
                <input value={(form as any)[key]} onChange={e=>setForm(f=>({...f,[key]:e.target.value}))} type={type} placeholder={ph}
                  className="w-full pl-9 pr-4 py-2.5 border border-[#E0D8CE] rounded-lg text-sm outline-none focus:border-[#138808] focus:ring-2 focus:ring-[#138808]/15"/>
              </div>
            </div>
          ))}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">पासवर्ड</label>
            <div className="relative"><Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
              <input value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))} type={showPw?'text':'password'} placeholder="कम से कम 8 अक्षर"
                className="w-full pl-9 pr-10 py-2.5 border border-[#E0D8CE] rounded-lg text-sm outline-none focus:border-[#138808] focus:ring-2 focus:ring-[#138808]/15"/>
              <button type="button" onClick={()=>setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">{showPw?<EyeOff size={15}/>:<Eye size={15}/>}</button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">पासवर्ड दोहराएं</label>
            <div className="relative"><Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
              <input value={form.confirm} onChange={e=>setForm(f=>({...f,confirm:e.target.value}))} type={showPw?'text':'password'} placeholder="पासवर्ड फिर डालें"
                className="w-full pl-9 pr-4 py-2.5 border border-[#E0D8CE] rounded-lg text-sm outline-none focus:border-[#138808] focus:ring-2 focus:ring-[#138808]/15"/>
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-[#138808] to-[#0C6606] text-white text-sm font-bold rounded-lg hover:opacity-90 disabled:opacity-60 transition-opacity">
            {loading?<span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>:'✓'} खाता बनाएं
          </button>
        </form>
        <p className="mt-5 text-center text-xs text-gray-500">पहले से खाता है? <Link href="/login" className="text-[#F6A84B] font-bold hover:underline">लॉगिन करें</Link></p>
        <p className="mt-2 text-center"><Link href="/" className="text-xs text-gray-400 hover:text-[#F6A84B]">← पोर्टल पर वापस जाएं</Link></p>
      </div>
    </div>
  )
}
