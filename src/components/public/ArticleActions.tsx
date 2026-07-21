'use client'
import { useState } from 'react'
import { Heart, Bookmark, Share2 } from 'lucide-react'
import toast from 'react-hot-toast'

interface Props {
  postId: string
  likeCount: number
  saveCount: number
  isLiked: boolean
  isSaved: boolean
  isLoggedIn: boolean
  shareUrl: string
  shareTitle: string
}

export default function ArticleActions({ postId, likeCount, saveCount, isLiked: initLiked, isSaved: initSaved, isLoggedIn, shareUrl, shareTitle }: Props) {
  const [liked, setLiked] = useState(initLiked)
  const [saved, setSaved] = useState(initSaved)
  const [likes, setLikes] = useState(likeCount)

  async function toggleLike() {
    if (!isLoggedIn) { toast.error('Like करने के लिए login करें'); return }
    const res = await fetch(`/api/posts/${postId}/like`, { method: 'POST' })
    if (res.ok) {
      const { liked: newLiked } = await res.json()
      setLiked(newLiked)
      setLikes(l => newLiked ? l + 1 : l - 1)
    }
  }

  async function toggleSave() {
    if (!isLoggedIn) { toast.error('Save करने के लिए login करें'); return }
    const res = await fetch(`/api/posts/${postId}/save`, { method: 'POST' })
    if (res.ok) {
      const { saved: newSaved } = await res.json()
      setSaved(newSaved)
      toast.success(newSaved ? 'Article saved!' : 'Removed from saved')
    }
  }

  function share(platform: string) {
    const url = encodeURIComponent(window.location.origin + shareUrl)
    const text = encodeURIComponent(shareTitle)
    const urls: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      whatsapp: `https://wa.me/?text=${text}%20${url}`,
    }
    if (urls[platform]) window.open(urls[platform], '_blank', 'noopener,noreferrer')
    else { navigator.clipboard.writeText(window.location.origin + shareUrl); toast.success('Link copied!') }
  }

  return (
    <div className="mt-8 pt-6 border-t border-gray-100">
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={toggleLike} className={`flex items-center gap-2 px-4 py-2 rounded-xl border font-semibold text-sm transition-all ${liked ? 'bg-red-50 border-red-300 text-red-600' : 'bg-white border-gray-200 text-gray-600 hover:border-red-200 hover:text-red-500'}`}>
          <Heart size={15} className={liked ? 'fill-current' : ''}/>{likes} Likes
        </button>
        <button onClick={toggleSave} className={`flex items-center gap-2 px-4 py-2 rounded-xl border font-semibold text-sm transition-all ${saved ? 'bg-blue-50 border-blue-300 text-blue-600' : 'bg-white border-gray-200 text-gray-600 hover:border-blue-200 hover:text-blue-500'}`}>
          <Bookmark size={15} className={saved ? 'fill-current' : ''}/>{saved ? 'Saved' : 'Save'}
        </button>
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-xs text-gray-500 font-medium">Share:</span>
          {[['whatsapp','📱','WhatsApp'],['twitter','🐦','Twitter'],['facebook','👥','Facebook'],['copy','🔗','Copy']].map(([p,icon,label]) => (
            <button key={p} onClick={()=>share(p)} title={label} className="w-9 h-9 rounded-xl bg-white border border-gray-200 hover:border-orange-300 hover:bg-orange-50 flex items-center justify-center text-base transition-all">{icon}</button>
          ))}
        </div>
      </div>
    </div>
  )
}
