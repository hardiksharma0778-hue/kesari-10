'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Search, LogIn, UserPlus, User, LogOut, LayoutDashboard, Menu, X, Bookmark, Heart } from 'lucide-react'
import toast from 'react-hot-toast'

interface BreakingItem { id: string; text: string }
interface UserData { id: string; name: string; role: string; avatar?: string }

const NAV_CATEGORIES = [
  { name: 'राष्ट्रीय', slug: 'rashtriya' },
  { name: 'अंतर्राष्ट्रीय', slug: 'antarrashtriya' },
  { name: 'राजनीति', slug: 'rajniti' },
  { name: 'खेल', slug: 'khel' },
  { name: 'मनोरंजन', slug: 'manoranjan' },
  { name: 'बिज़नेस', slug: 'business' },
  { name: 'टेक्नोलॉजी', slug: 'technology' },
  { name: 'स्वास्थ्य', slug: 'swasthya' },
]

export default function PublicHeader({
  breakingNews, initialUser
}: {
  breakingNews: BreakingItem[]
  initialUser: UserData | null
}) {
  const router = useRouter()
  const [user, setUser] = useState<UserData | null>(initialUser)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQ, setSearchQ] = useState('')
  const [searchResults, setSearchResults] = useState<any>(null)
  const searchRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false)
        setSearchResults(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (searchQ.length < 2) { setSearchResults(null); return }
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(searchQ)}`)
        .then(r => r.json())
        .then(d => setSearchResults(d))
        .catch(() => {})
    }, 300)
    return () => clearTimeout(t)
  }, [searchQ])

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    setUser(null)
    toast.success('लॉगआउट सफल')
    router.push('/')
    router.refresh()
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (searchQ.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQ)}`)
      setSearchOpen(false)
      setSearchResults(null)
    }
  }

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN'

  return (
    <header className="bg-white shadow-sm relative z-50">
      {/* Top utility bar */}
      <div className="bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center justify-between text-xs">
          <div className="flex items-center gap-4 text-gray-400">
            <span>{new Date().toLocaleDateString('hi-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</span>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Link href="/profile" className="flex items-center gap-1.5 text-gray-300 hover:text-white transition-colors">
                  <User size={12}/>{user.name.split(' ')[0]}
                </Link>
                <Link href="/saved" className="flex items-center gap-1.5 text-gray-300 hover:text-white transition-colors">
                  <Bookmark size={12}/>Saved
                </Link>
                {isAdmin && (
                  <Link href="/admin/dashboard" className="flex items-center gap-1.5 text-orange-400 hover:text-orange-300 transition-colors font-semibold">
                    <LayoutDashboard size={12}/>Admin Panel
                  </Link>
                )}
                <button onClick={logout} className="flex items-center gap-1.5 text-gray-400 hover:text-red-400 transition-colors">
                  <LogOut size={12}/>Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="flex items-center gap-1.5 text-gray-300 hover:text-white transition-colors">
                  <LogIn size={12}/>Login
                </Link>
                <Link href="/register" className="flex items-center gap-1.5 text-orange-400 hover:text-orange-300 transition-colors font-semibold">
                  <UserPlus size={12}/>Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main header with NEW LOGO */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex-shrink-0">
            <Image
              src="/images/kesari-logo.png"
              alt="The Kesari Times"
              width={280}
              height={50}
              className="h-12 w-auto"
              priority
            />
          </Link>

          <div className="flex items-center gap-3" ref={searchRef}>
            {/* Live search */}
            <div className="relative hidden md:block">
              <form onSubmit={handleSearch}>
                <div className="flex items-center bg-gray-50 border border-gray-200 rounded-full px-4 py-2 gap-2 hover:border-orange-300 focus-within:border-orange-400 focus-within:bg-white transition-all w-72">
                  <Search size={16} className="text-gray-400 flex-shrink-0"/>
                  <input
                    value={searchQ}
                    onChange={e => setSearchQ(e.target.value)}
                    onFocus={() => setSearchOpen(true)}
                    placeholder="खबरें, कैटेगरी, टैग खोजें..."
                    className="bg-transparent text-sm outline-none w-full placeholder:text-gray-400"
                  />
                  {searchQ && <button type="button" onClick={() => { setSearchQ(''); setSearchResults(null); }}><X size={14} className="text-gray-400 hover:text-gray-600"/></button>}
                </div>
              </form>
              {/* Search results dropdown */}
              {searchResults && (searchResults.posts?.length > 0 || searchResults.categories?.length > 0) && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50 max-h-96 overflow-y-auto">
                  {searchResults.posts?.length > 0 && (
                    <div>
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wide px-4 py-2 bg-gray-50">Articles</p>
                      {searchResults.posts.slice(0,5).map((p: any) => (
                        <Link key={p.id} href={`/article/${p.slug}`} onClick={() => { setSearchResults(null); setSearchQ(''); }}
                          className="flex items-center gap-3 px-4 py-3 hover:bg-orange-50 transition-colors border-b border-gray-50">
                          <Search size={14} className="text-gray-300 flex-shrink-0"/>
                          <p className="text-sm text-gray-800 line-clamp-1">{p.title}</p>
                        </Link>
                      ))}
                    </div>
                  )}
                  {searchResults.categories?.length > 0 && (
                    <div>
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wide px-4 py-2 bg-gray-50">Categories</p>
                      {searchResults.categories.map((c: any) => (
                        <Link key={c.id} href={`/category/${c.slug}`} onClick={() => { setSearchResults(null); setSearchQ(''); }}
                          className="flex items-center gap-3 px-4 py-3 hover:bg-orange-50 transition-colors">
                          <div className="w-3 h-3 rounded-full flex-shrink-0" style={{background:c.color}}/>
                          <p className="text-sm text-gray-700">{c.name}</p>
                        </Link>
                      ))}
                    </div>
                  )}
                  {searchResults.posts?.length > 0 && (
                    <Link href={`/search?q=${encodeURIComponent(searchQ)}`} onClick={() => setSearchResults(null)} className="block px-4 py-3 text-center text-sm text-orange-600 font-semibold hover:bg-orange-50 border-t border-gray-100">
                      सभी परिणाम देखें →
                    </Link>
                  )}
                </div>
              )}
            </div>
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-lg hover:bg-gray-100">
              {menuOpen ? <X size={20}/> : <Menu size={20}/>}
            </button>
          </div>
        </div>
      </div>

      {/* Navigation bar */}
      <nav className="bg-gradient-to-r from-orange-500 to-orange-600 shadow-md">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-stretch overflow-x-auto scrollbar-hide">
            <Link href="/" className="px-4 py-3 text-sm font-bold text-white hover:bg-white/20 whitespace-nowrap border-b-2 border-transparent hover:border-white transition-all">
              🏠 होम
            </Link>
            {NAV_CATEGORIES.map(c => (
              <Link key={c.slug} href={`/category/${c.slug}`} className="px-4 py-3 text-sm font-semibold text-white/90 hover:text-white hover:bg-white/20 whitespace-nowrap border-b-2 border-transparent hover:border-white transition-all">
                {c.name}
              </Link>
            ))}
            <div className="ml-auto flex-shrink-0 flex items-center">
              <Link href="/live" className="flex items-center gap-2 mx-3 my-1 px-3 py-1.5 bg-red-600 text-white text-xs font-black rounded-md whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"/>LIVE
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Breaking news ticker */}
      {breakingNews.length > 0 && (
        <div className="bg-orange-50 border-b border-orange-200 flex items-center h-9 overflow-hidden">
          <div className="flex-shrink-0 bg-red-600 text-white text-[11px] font-black px-4 h-full flex items-center gap-1.5 tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"/>⚡ BREAKING
          </div>
          <div className="w-0 h-0 border-t-[18px] border-b-[18px] border-l-[10px] border-t-transparent border-b-transparent border-l-red-600 flex-shrink-0"/>
          <div className="flex-1 overflow-hidden">
            <div className="ticker-animate inline-flex whitespace-nowrap">
              {[...breakingNews, ...breakingNews].map((item, i) => (
                <span key={i} className="inline-flex items-center gap-3 px-6 text-sm font-medium text-gray-800">
                  {item.text}
                  <span className="text-orange-400 font-black">◆</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-lg">
          <div className="p-4 space-y-1">
            <form onSubmit={handleSearch} className="mb-3">
              <div className="flex gap-2">
                <input value={searchQ} onChange={e=>setSearchQ(e.target.value)} placeholder="खोजें..." className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-400"/>
                <button type="submit" className="px-4 py-2 bg-orange-500 text-white text-sm font-semibold rounded-lg">खोजें</button>
              </div>
            </form>
            {[{name:'होम',href:'/'}, ...NAV_CATEGORIES.map(c=>({name:c.name,href:`/category/${c.slug}`}))].map(item => (
              <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-sm font-medium text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors">{item.name}</Link>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}
