'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Mail, Lock, Eye, EyeOff, LogIn } from 'lucide-react'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!email || !password) { setError('Email और password दोनों ज़रूरी हैं।'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ email, password }) })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Login failed'); return }
      toast.success(`स्वागत है, ${data.user.name}!`)
      if (data.role === 'READER') router.push('/')
      else router.push('/admin/dashboard')
      router.refresh()
    } finally { setLoading(false) }
  }

  return (
    <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
      {/* Header with logo */}
      <div className="bg-gradient-to-br from-orange-500 to-orange-600 px-8 py-8 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 right-0 h-2 bg-orange-400"/>
          <div className="absolute bottom-0 left-0 right-0 h-2 bg-green-500"/>
        </div>
        <Image src="/images/kesari-logo.png" alt="The Kesari Times" width={240} height={46} className="h-12 w-auto mx-auto mb-3 brightness-0 invert" priority/>
        <p className="text-orange-100 text-xs font-medium">Secure Login Portal</p>
      </div>

      <div className="p-8">
        <h1 className="text-xl font-black text-gray-800 mb-1 text-center">साइन इन करें</h1>
        <p className="text-xs text-gray-500 mb-6 text-center">CMS में लॉगिन करें</p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center gap-2">
            <span className="text-red-500">⚠</span>{error}
          </div>
        )}

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"/>
              <input value={email} onChange={e=>setEmail(e.target.value)} type="email" placeholder="your@email.com" autoComplete="email"
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all" style={{direction:'ltr'}}/>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Password</label>
            <div className="relative">
              <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"/>
              <input value={password} onChange={e=>setPassword(e.target.value)} type={showPw?'text':'password'} placeholder="••••••••" autoComplete="current-password"
                className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-xl text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all"/>
              <button type="button" onClick={()=>setShowPw(!showPw)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                {showPw ? <EyeOff size={15}/> : <Eye size={15}/>}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white text-sm font-bold rounded-xl hover:from-orange-600 hover:to-orange-700 disabled:opacity-60 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5">
            {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <LogIn size={15}/>}
            Sign In
          </button>
        </form>

        <div className="mt-5 flex items-center gap-3"><div className="flex-1 h-px bg-gray-100"/><span className="text-xs text-gray-400">or</span><div className="flex-1 h-px bg-gray-100"/></div>
        <Link href="/register" className="mt-4 w-full flex items-center justify-center py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:border-orange-300 hover:text-orange-600 hover:bg-orange-50 transition-all">
          Create New Account
        </Link>

        <div className="mt-5 p-4 bg-gray-50 rounded-xl text-xs text-gray-500 space-y-1.5">
          <p className="font-bold text-gray-600 mb-2">Demo Credentials:</p>
          <p>🔑 <strong>Super Admin:</strong> admin@thekesaritimes.com / Admin@2025</p>
          <p>✍️ <strong>Editor:</strong> editor@thekesaritimes.com / Editor@2025</p>
          <p>👤 <strong>Reader:</strong> reader@example.com / Reader@2025</p>
        </div>
        <p className="mt-4 text-center"><Link href="/" className="text-xs text-gray-400 hover:text-orange-500 transition-colors">← Back to The Kesari Times</Link></p>
      </div>
    </div>
  )
}
