'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { Save, Eye, Send, X, ChevronDown } from 'lucide-react'
import toast from 'react-hot-toast'
import { FONTS } from '@/lib/utils'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import Button from '@/components/ui/Button'

const TipTapEditor = dynamic(() => import('@/components/editor/TipTapEditor'), {
  ssr: false,
  loading: () => (
    <div className="h-72 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 border border-[#E0D8CE]">
      <div className="text-center"><div className="w-6 h-6 border-2 border-orange-300 border-t-orange-500 rounded-full animate-spin mx-auto mb-2"/><p className="text-sm">Editor loading...</p></div>
    </div>
  )
})

interface Props { post?: any; categories: any[]; tags: any[]; author: any }

function buildCategoryTree(cats: any[], parentId: string | null = null, depth = 0): any[] {
  return cats.filter(c => c.parentId === parentId).flatMap(c => [{ ...c, _depth: depth }, ...buildCategoryTree(cats, c.id, depth + 1)])
}

export default function PostForm({ post, categories = [], tags = [], author }: Props) {
  const router = useRouter()
  const isEdit = !!post
  const [form, setForm] = useState({
    title: post?.title ?? '',
    slug: post?.slug ?? '',
    excerpt: post?.excerpt ?? '',
    content: post?.content ?? '',
    categoryId: post?.categoryId ?? '',
    status: post?.status ?? 'DRAFT',
    type: post?.type ?? 'ARTICLE',
    language: post?.language ?? 'HINDI',
    font: post?.font ?? 'Noto Sans Devanagari',
    isBreaking: post?.isBreaking ?? false,
    isFeatured: post?.isFeatured ?? false,
    coverImage: post?.coverImage ?? '',
    metaTitle: post?.metaTitle ?? '',
    metaDesc: post?.metaDesc ?? '',
    tagIds: post?.tags?.map((t: any) => t.tagId) ?? [],
  })
  const [loading, setLoading] = useState<'draft' | 'publish' | null>(null)
  const catTree = buildCategoryTree(categories ?? [])

  function slugify(t: string) {
    return t.toLowerCase().trim().replace(/[^\u0900-\u097Fa-z0-9\s-]/g, '').replace(/\s+/g, '-').slice(0, 60)
  }
  function setTitle(v: string) { setForm(f => ({ ...f, title: v, slug: f.slug || slugify(v) })) }
  function toggleTag(id: string) { setForm(f => ({ ...f, tagIds: f.tagIds.includes(id) ? f.tagIds.filter((t: string) => t !== id) : [...f.tagIds, id] })) }

  async function save(status: 'DRAFT' | 'PUBLISHED') {
    if (!form.title.trim()) { toast.error('Title ज़रूरी है'); return }
    if (!form.content.trim() || form.content === '<p></p>') { toast.error('Content ज़रूरी है'); return }
    setLoading(status === 'DRAFT' ? 'draft' : 'publish')
    try {
      const body = { ...form, status, categoryId: form.categoryId || null }
      const url = isEdit ? `/api/posts/${post.id}` : '/api/posts'
      const method = isEdit ? 'PATCH' : 'POST'
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error || 'Save failed'); return }
      toast.success(status === 'PUBLISHED' ? '🎉 पोस्ट प्रकाशित हो गई!' : '💾 Draft सेव हो गया!')
      router.push('/admin/posts')
      router.refresh()
    } finally { setLoading(null) }
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* Main editor */}
      <div className="xl:col-span-2 space-y-5">
        <div className="bg-white rounded-xl border border-[#E8E0D5] p-5 space-y-4">
          <h2 className="font-bold text-gray-700 text-sm flex items-center gap-2">✍️ मुख्य जानकारी</h2>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Title / हेडलाइन <span className="text-red-500">*</span></label>
            <textarea value={form.title} onChange={e => setTitle(e.target.value)} rows={2} placeholder="पोस्ट का शीर्षक यहाँ लिखें..." className="w-full px-4 py-3 border border-[#E0D8CE] rounded-xl text-base font-bold text-gray-800 resize-none outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all"/>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Slug (URL)" value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} placeholder="auto-generated" style={{direction: 'ltr', fontFamily: 'monospace'}} hint="kesarinews.com/article/slug"/>
            <Input label="Excerpt / Short Description" value={form.excerpt} onChange={e => setForm(f => ({ ...f, excerpt: e.target.value }))} placeholder="एक पंक्ति का सारांश..."/>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E8E0D5] p-5">
          <h2 className="font-bold text-gray-700 text-sm mb-4 flex items-center gap-2">📝 Full Content <span className="text-red-500">*</span></h2>
          <TipTapEditor content={form.content} onChange={v => setForm(f => ({ ...f, content: v }))} font={form.font}/>
        </div>

        <div className="bg-white rounded-xl border border-[#E8E0D5] p-5">
          <h2 className="font-bold text-gray-700 text-sm mb-3">🏷️ Tags</h2>
          {tags.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center bg-gray-50 rounded-lg">No tags available. <a href="/admin/tags" className="text-orange-500 hover:underline">Create tags first →</a></p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {tags.map((t: any) => (
                <button key={t.id} type="button" onClick={() => toggleTag(t.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${form.tagIds.includes(t.id) ? 'bg-orange-500 text-white border-transparent' : 'bg-white text-gray-600 border-[#E0D8CE] hover:border-orange-400'}`}>
                  #{t.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#E8E0D5] p-5 space-y-4">
          <h2 className="font-bold text-gray-700 text-sm">🔍 SEO Settings</h2>
          <Input label="Meta Title (optional)" value={form.metaTitle} onChange={e => setForm(f => ({ ...f, metaTitle: e.target.value }))} placeholder="Custom SEO title..." maxLength={60}/>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Meta Description (optional)</label>
            <textarea value={form.metaDesc} onChange={e => setForm(f => ({ ...f, metaDesc: e.target.value }))} rows={2} maxLength={160} placeholder="Custom SEO description..." className="w-full px-3 py-2.5 border border-[#E0D8CE] rounded-lg text-sm resize-none outline-none focus:border-orange-400 transition-all"/>
          </div>
          <div className="border border-gray-200 rounded-lg p-3 bg-gray-50">
            <p className="text-blue-700 font-semibold text-sm truncate">{form.metaTitle || form.title || 'Title...'}</p>
            <p className="text-green-700 text-xs mt-0.5">thekesaritimes.com › article › {form.slug || 'slug'}</p>
            <p className="text-gray-600 text-xs mt-1 line-clamp-2">{form.metaDesc || form.excerpt || 'Description...'}</p>
          </div>
        </div>

        <div className="flex items-center justify-between bg-white rounded-xl border border-[#E8E0D5] px-5 py-4">
          <Button variant="ghost" onClick={() => router.back()}><X size={14}/>रद्द करें</Button>
          <div className="flex gap-3">
            <Button variant="outline" loading={loading === 'draft'} onClick={() => save('DRAFT')}><Save size={14}/>Draft</Button>
            <Button variant="secondary" onClick={() => window.open(`/article/${form.slug || 'preview'}`, '_blank')}><Eye size={14}/>Preview</Button>
            <Button loading={loading === 'publish'} onClick={() => save('PUBLISHED')}><Send size={14}/>Publish</Button>
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <div className="space-y-5">
        <div className="bg-white rounded-xl border border-[#E8E0D5] p-5 space-y-4">
          <h2 className="font-bold text-gray-700 text-sm">⚙️ Settings</h2>
          <Select label="Post Type" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
            <option value="ARTICLE">📰 News Article</option>
            <option value="BLOG">✍️ Blog Post</option>
            <option value="VIDEO">🎬 Video Post</option>
            <option value="GALLERY">🖼️ Image Gallery</option>
          </Select>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Category</label>
            {catTree.length === 0 ? (
              <div className="w-full px-3 py-2.5 border border-[#E0D8CE] rounded-lg text-sm bg-gray-50 text-gray-400">
                No categories available. <a href="/admin/categories" className="text-orange-500 hover:underline">Add categories first →</a>
              </div>
            ) : (
              <select value={form.categoryId} onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))} className="w-full px-3 py-2.5 border border-[#E0D8CE] rounded-lg text-sm bg-white outline-none focus:border-orange-400">
                <option value="">— No Category —</option>
                {catTree.map((c: any) => (
                  <option key={c.id} value={c.id}>{'\u00A0'.repeat(c._depth * 3)}{c._depth > 0 ? '└ ' : ''}{c.name}</option>
                ))}
              </select>
            )}
          </div>
          <Select label="Language" value={form.language} onChange={e => setForm(f => ({ ...f, language: e.target.value }))}>
            <option value="HINDI">हिंदी</option>
            <option value="GUJARATI">ગુજરાતી</option>
            <option value="ENGLISH">English</option>
          </Select>
          <Select label="Font Family" value={form.font} onChange={e => setForm(f => ({ ...f, font: e.target.value }))}>
            {FONTS.map(font => <option key={font.id} value={font.name}>{font.name} ({font.lang})</option>)}
          </Select>
          <Select label="Status" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
            <option value="DRAFT">Draft</option>
            <option value="REVIEW">Under Review</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="PUBLISHED">Published</option>
          </Select>
        </div>

        <div className="bg-white rounded-xl border border-[#E8E0D5] p-5 space-y-3">
          <h2 className="font-bold text-gray-700 text-sm">🖼️ Cover Image URL</h2>
          <Input value={form.coverImage} onChange={e => setForm(f => ({ ...f, coverImage: e.target.value }))} placeholder="https://..." style={{direction: 'ltr'}}/>
          {form.coverImage && (
            <div className="relative rounded-lg overflow-hidden aspect-video border border-[#E0D8CE] bg-gray-50">
              <img src={form.coverImage} alt="Cover preview" className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}/>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#E8E0D5] p-5 space-y-3">
          <h2 className="font-bold text-gray-700 text-sm">🚀 Options</h2>
          {[['isBreaking', '⚡ Breaking News Ticker में दिखाएं'], ['isFeatured', '⭐ Homepage Hero में फीचर करें']].map(([key, label]) => (
            <label key={key} className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-orange-50 transition-colors">
              <input type="checkbox" checked={(form as any)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.checked }))} className="w-4 h-4 accent-orange-500"/>
              <span className="text-sm text-gray-700">{label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  )
}
