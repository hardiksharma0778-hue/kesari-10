'use client'
import { useState } from 'react'
import { Save, Globe, Type, Mail, Link } from 'lucide-react'
import toast from 'react-hot-toast'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

export default function SettingsForm({ settings: init, isSuperAdmin }: { settings: Record<string,string>; isSuperAdmin: boolean }) {
  const [form, setForm] = useState({ siteName: init.siteName||'केसरी न्यूज़', tagline: init.tagline||'आपकी पसंद का दैनिक...', siteUrl: init.siteUrl||'https://kesarinews.com', contactEmail: init.contactEmail||'contact@kesarinews.com', defaultLanguage: init.defaultLanguage||'HINDI', defaultFont: init.defaultFont||'Noto Sans Devanagari' })
  const [loading, setLoading] = useState(false)

  async function save() {
    setLoading(true)
    const res = await fetch('/api/settings', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(form) })
    if (res.ok) { toast.success('Settings saved!') } else { toast.error('Failed') }
    setLoading(false)
  }

  const FONTS = ['Noto Sans Devanagari','Noto Serif Devanagari','Hind','Noto Sans Gujarati','Hind Vadodara','Baloo Bhai 2','Inter','Roboto','Merriweather','Lora']

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-[#E8E0D5] p-6 space-y-5">
        <h2 className="font-bold text-gray-800 flex items-center gap-2"><Globe size={16} className="text-[#F6A84B]"/>Site Information</h2>
        <Input label="Portal Name" value={form.siteName} onChange={e=>setForm(f=>({...f,siteName:e.target.value}))}/>
        <Input label="Tagline" value={form.tagline} onChange={e=>setForm(f=>({...f,tagline:e.target.value}))}/>
        <Input label="Site URL" value={form.siteUrl} onChange={e=>setForm(f=>({...f,siteUrl:e.target.value}))} style={{direction:'ltr'}}/>
        <Input label="Contact Email" value={form.contactEmail} onChange={e=>setForm(f=>({...f,contactEmail:e.target.value}))} style={{direction:'ltr'}}/>
      </div>
      <div className="bg-white rounded-xl border border-[#E8E0D5] p-6 space-y-5">
        <h2 className="font-bold text-gray-800 flex items-center gap-2"><Type size={16} className="text-[#F6A84B]"/>Language & Font Defaults</h2>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Default Language</label>
          <select value={form.defaultLanguage} onChange={e=>setForm(f=>({...f,defaultLanguage:e.target.value}))} className="w-full border border-[#E0D8CE] rounded-lg px-3 py-2.5 text-sm bg-white outline-none focus:border-[#F6A84B]">
            <option value="HINDI">हिंदी</option><option value="GUJARATI">ગુજરાતી</option><option value="ENGLISH">English</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Default Font</label>
          <select value={form.defaultFont} onChange={e=>setForm(f=>({...f,defaultFont:e.target.value}))} className="w-full border border-[#E0D8CE] rounded-lg px-3 py-2.5 text-sm bg-white outline-none focus:border-[#F6A84B]">
            {FONTS.map(f=><option key={f}>{f}</option>)}
          </select>
        </div>
      </div>
      <div className="bg-white rounded-xl border border-[#E8E0D5] p-6">
        <h2 className="font-bold text-gray-800 mb-4">🎨 Tiranga Brand Colors</h2>
        <div className="flex gap-4 flex-wrap">
          {[['Saffron','#F6A84B'],['Navy','#4A5C8A'],['Green','#138808'],['White','#FFFFFF']].map(([n,c])=>(
            <div key={n} className="text-center"><div className="w-12 h-12 rounded-xl border border-gray-200 shadow-sm mb-2" style={{background:c}}/><p className="text-xs text-gray-600 font-semibold">{n}</p><p className="text-[10px] text-gray-400 font-mono">{c}</p></div>
          ))}
        </div>
      </div>
      <Button onClick={save} loading={loading} size="lg"><Save size={16}/>Settings Save करें</Button>
    </div>
  )
}
