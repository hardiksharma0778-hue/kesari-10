'use client'
import { useState } from 'react'
import { MessageCircle, Send, Reply, Edit, Trash2, Pin } from 'lucide-react'
import toast from 'react-hot-toast'
import { timeAgo } from '@/lib/utils'
import Link from 'next/link'

interface User { id: string; name: string; role: string }
interface Comment {
  id: string; text: string; createdAt: string; likes: number; isPinned: boolean
  user: { id: string; name: string; avatar?: string }
  replies?: Comment[]
}

const AVATAR_COLORS = ['#F6A84B','#138808','#000080','#CC0000','#7B2D8B','#006B6B']
function avatarColor(name: string) { return AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length] }

function CommentItem({ comment, postId, user, onRefresh, depth = 0 }: { comment: Comment; postId: string; user: User | null; onRefresh: () => void; depth?: number }) {
  const [replying, setReplying] = useState(false)
  const [editing, setEditing] = useState(false)
  const [replyText, setReplyText] = useState('')
  const [editText, setEditText] = useState(comment.text)
  const [loading, setLoading] = useState(false)

  async function submitReply() {
    if (!replyText.trim()) return
    setLoading(true)
    const res = await fetch('/api/comments', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ text: replyText.trim(), postId, parentId: comment.id }) })
    if (res.ok) { toast.success('जवाब भेजा गया — समीक्षा के बाद दिखेगा'); setReplyText(''); setReplying(false); onRefresh() }
    else { const d = await res.json(); toast.error(d.error || 'Error') }
    setLoading(false)
  }

  async function submitEdit() {
    if (!editText.trim()) return
    setLoading(true)
    const res = await fetch(`/api/comments/${comment.id}`, { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ text: editText.trim() }) })
    if (res.ok) { toast.success('Updated'); setEditing(false); onRefresh() } else toast.error('Error')
    setLoading(false)
  }

  async function deleteComment() {
    if (!confirm('Delete this comment?')) return
    const res = await fetch(`/api/comments/${comment.id}`, { method: 'DELETE' })
    if (res.ok) { toast.success('Deleted'); onRefresh() } else toast.error('Error')
  }

  const isOwn = user?.id === comment.user.id
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN'

  return (
    <div className={`${depth > 0 ? 'ml-10 mt-3 pl-4 border-l-2 border-orange-100' : ''}`}>
      <div className="flex gap-3">
        <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0" style={{background: avatarColor(comment.user.name)}}>
          {comment.user.name[0].toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="bg-gray-50 rounded-xl px-4 py-3">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="text-sm font-bold text-gray-800">{comment.user.name}</span>
              {comment.isPinned && <span className="px-1.5 py-0.5 bg-orange-100 text-orange-700 text-[10px] font-bold rounded-full flex items-center gap-1"><Pin size={9}/>Pinned</span>}
              <span className="text-xs text-gray-400">{timeAgo(comment.createdAt)}</span>
            </div>
            {editing ? (
              <div className="space-y-2">
                <textarea value={editText} onChange={e=>setEditText(e.target.value)} rows={3} className="w-full text-sm text-gray-800 bg-white border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-orange-400 resize-none"/>
                <div className="flex gap-2">
                  <button onClick={submitEdit} disabled={loading} className="px-3 py-1.5 bg-orange-500 text-white text-xs font-bold rounded-lg disabled:opacity-50">Save</button>
                  <button onClick={()=>setEditing(false)} className="px-3 py-1.5 bg-gray-100 text-gray-600 text-xs font-semibold rounded-lg">Cancel</button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-700 leading-relaxed">{comment.text}</p>
            )}
          </div>
          <div className="flex items-center gap-4 mt-1.5 pl-2">
            {user && !editing && depth === 0 && (
              <button onClick={()=>setReplying(!replying)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-orange-500 transition-colors font-medium">
                <Reply size={12}/>Reply
              </button>
            )}
            {isOwn && !editing && (
              <>
                <button onClick={()=>setEditing(true)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-blue-500 transition-colors"><Edit size={12}/>Edit</button>
                <button onClick={deleteComment} className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-500 transition-colors"><Trash2 size={12}/>Delete</button>
              </>
            )}
            {isAdmin && !isOwn && (
              <button onClick={deleteComment} className="flex items-center gap-1 text-xs text-red-400 hover:text-red-600 transition-colors"><Trash2 size={12}/>Remove</button>
            )}
          </div>
          {replying && (
            <div className="mt-3 flex gap-2">
              <textarea value={replyText} onChange={e=>setReplyText(e.target.value)} rows={2} placeholder={`@${comment.user.name} को जवाब दें...`} className="flex-1 text-sm border border-gray-200 rounded-xl px-3 py-2 outline-none focus:border-orange-400 resize-none"/>
              <button onClick={submitReply} disabled={loading||!replyText.trim()} className="px-4 py-2 bg-orange-500 text-white text-sm font-bold rounded-xl disabled:opacity-50 flex-shrink-0 self-end">
                {loading ? '...' : <Send size={14}/>}
              </button>
            </div>
          )}
        </div>
      </div>
      {comment.replies?.map(reply => (
        <CommentItem key={reply.id} comment={reply} postId={postId} user={user} onRefresh={onRefresh} depth={depth+1}/>
      ))}
    </div>
  )
}

export default function ArticleComments({ postId, comments: initial, user }: { postId: string; comments: Comment[]; user: User | null }) {
  const [comments, setComments] = useState(initial)
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)

  async function refresh() {
    const res = await fetch(`/api/comments?postId=${postId}&status=APPROVED`)
    if (res.ok) { const data = await res.json(); setComments(data.comments || []) }
  }

  async function submit() {
    if (!text.trim()) return
    setLoading(true)
    try {
      const res = await fetch('/api/comments', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ text: text.trim(), postId }) })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error || 'Error'); return }
      toast.success('टिप्पणी भेजी गई — समीक्षा के बाद प्रकाशित होगी')
      setText('')
    } finally { setLoading(false) }
  }

  return (
    <div className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-50 p-6">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
        <MessageCircle size={20} className="text-orange-500"/>
        <h2 className="font-black text-gray-800">टिप्पणियाँ ({comments.length})</h2>
      </div>

      {user ? (
        <div className="mb-6">
          <div className="flex gap-3">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0" style={{background: avatarColor(user.name)}}>
              {user.name[0].toUpperCase()}
            </div>
            <div className="flex-1">
              <textarea value={text} onChange={e=>setText(e.target.value)} rows={3} placeholder="अपनी टिप्पणी लिखें..." className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm resize-none outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all bg-gray-50 focus:bg-white"/>
              <div className="flex justify-end mt-2">
                <button onClick={submit} disabled={loading || !text.trim()} className="flex items-center gap-2 px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold rounded-xl disabled:opacity-50 transition-colors">
                  {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <Send size={14}/>}भेजें
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mb-6 p-4 bg-orange-50 rounded-xl border border-orange-100 text-center">
          <p className="text-sm text-gray-600">टिप्पणी करने के लिए <Link href="/login" className="text-orange-600 font-bold hover:underline">Login करें</Link> या <Link href="/register" className="text-green-600 font-bold hover:underline">Register करें</Link></p>
        </div>
      )}

      <div className="space-y-5">
        {comments.filter(c => !c.isPinned).length === 0 && comments.filter(c => c.isPinned).length === 0 && (
          <p className="text-center text-gray-400 text-sm py-8">अभी कोई टिप्पणी नहीं। पहले आप लिखें!</p>
        )}
        {comments.filter(c => c.isPinned).map(c => (
          <CommentItem key={c.id} comment={c} postId={postId} user={user} onRefresh={refresh}/>
        ))}
        {comments.filter(c => !c.isPinned).map(c => (
          <CommentItem key={c.id} comment={c} postId={postId} user={user} onRefresh={refresh}/>
        ))}
      </div>
    </div>
  )
}
