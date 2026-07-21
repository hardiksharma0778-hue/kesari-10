'use client'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import { TextStyle } from '@tiptap/extension-text-style'
import Color from '@tiptap/extension-color'
import Highlight from '@tiptap/extension-highlight'
import TextAlign from '@tiptap/extension-text-align'
import { Table } from '@tiptap/extension-table'
import { TableRow } from '@tiptap/extension-table-row'
import { TableCell } from '@tiptap/extension-table-cell'
import { TableHeader } from '@tiptap/extension-table-header'
import Underline from '@tiptap/extension-underline'
import FontFamily from '@tiptap/extension-font-family'
import Placeholder from '@tiptap/extension-placeholder'
import CharacterCount from '@tiptap/extension-character-count'
import Youtube from '@tiptap/extension-youtube'
import { Bold, Italic, UnderlineIcon, Strikethrough, AlignLeft, AlignCenter, AlignRight, AlignJustify, List, ListOrdered, Quote, Undo, Redo, Link as LinkIcon, Image as ImageIcon, Table as TableIcon, Heading1, Heading2, Heading3, Highlighter, Palette, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props { content: string; onChange: (html: string) => void; font?: string }

export default function TipTapEditor({ content, onChange, font }: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1,2,3,4,5,6] } }),
      Image.configure({ HTMLAttributes: { class: 'max-w-full rounded-lg my-2' } }),
      Link.configure({ openOnClick: false, HTMLAttributes: { class: 'text-blue-700 underline cursor-pointer' } }),
      TextStyle, Color,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Table.configure({ resizable: true }),
      TableRow, TableCell, TableHeader,
      Underline,
      FontFamily,
      Youtube.configure({ controls: true, HTMLAttributes: { class: 'w-full rounded-lg my-3' } }),
      Placeholder.configure({ placeholder: 'पूरा आर्टिकल यहां लिखें...' }),
      CharacterCount,
    ],
    content,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: { attributes: { class: 'ProseMirror outline-none', style: font ? `font-family:'${font}',sans-serif` : '' } },
  })

  if (!editor) return null

  function addImage() {
    const url = prompt('Image URL:')
    if (url) editor!.chain().focus().setImage({ src: url }).run()
  }
  function addLink() {
    const url = prompt('URL:', 'https://')
    if (url) editor!.chain().focus().setLink({ href: url }).run()
  }
  function addTable() { editor!.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() }
  function addYoutube() { const url = prompt('YouTube URL:'); if (url) editor!.chain().focus().setYoutubeVideo({ src: url }).run() }

  const ToolBtn = ({ onClick, active, title, children }: { onClick: () => void; active?: boolean; title: string; children: React.ReactNode }) => (
    <button type="button" onClick={onClick} title={title}
      className={cn('w-8 h-8 rounded-md flex items-center justify-center transition-colors text-gray-600 hover:bg-orange-100 hover:text-orange-700', active && 'bg-[#F6A84B] text-white hover:bg-[#E07A00] hover:text-white')}>
      {children}
    </button>
  )
  const Sep = () => <div className="w-px h-6 bg-gray-200 mx-1"/>

  return (
    <div className="border border-[#E0D8CE] rounded-xl overflow-hidden focus-within:border-[#F6A84B] focus-within:ring-2 focus-within:ring-[#F6A84B]/15 transition-all">
      {/* Toolbar */}
      <div className="bg-[#FDFAF5] border-b border-[#E8E0D5] px-3 py-2 flex flex-wrap gap-1 items-center">
        <ToolBtn onClick={()=>editor.chain().focus().undo().run()} title="Undo"><Undo size={14}/></ToolBtn>
        <ToolBtn onClick={()=>editor.chain().focus().redo().run()} title="Redo"><Redo size={14}/></ToolBtn>
        <Sep/>
        <select onChange={e=>{const v=parseInt(e.target.value);v?editor.chain().focus().toggleHeading({level:v as any}).run():editor.chain().focus().setParagraph().run();}} className="text-xs border border-[#E0D8CE] rounded-md px-2 py-1 bg-white outline-none focus:border-[#F6A84B] h-8">
          <option value="0">Paragraph</option>
          {[1,2,3,4,5,6].map(l=><option key={l} value={l}>Heading {l}</option>)}
        </select>
        <select onChange={e=>editor.chain().focus().setFontFamily(e.target.value).run()} className="text-xs border border-[#E0D8CE] rounded-md px-2 py-1 bg-white outline-none focus:border-[#F6A84B] h-8 max-w-32">
          <option value="">Default Font</option>
          {['Noto Sans Devanagari','Noto Serif Devanagari','Hind','Noto Sans Gujarati','Hind Vadodara','Baloo Bhai 2','Inter','Roboto','Merriweather','Lora'].map(f=><option key={f} value={f}>{f}</option>)}
        </select>
        <Sep/>
        <ToolBtn onClick={()=>editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Bold"><Bold size={14}/></ToolBtn>
        <ToolBtn onClick={()=>editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Italic"><Italic size={14}/></ToolBtn>
        <ToolBtn onClick={()=>editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')} title="Underline"><UnderlineIcon size={14}/></ToolBtn>
        <ToolBtn onClick={()=>editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} title="Strike"><Strikethrough size={14}/></ToolBtn>
        <Sep/>
        <label title="Text Color" className={cn('w-8 h-8 rounded-md flex items-center justify-center transition-colors cursor-pointer text-gray-600 hover:bg-orange-100 hover:text-orange-700')}>
          <Palette size={14}/><input type="color" className="absolute opacity-0 w-0 h-0" onChange={e=>editor.chain().focus().setColor(e.target.value).run()}/>
        </label>
        <label title="Highlight" className={cn('w-8 h-8 rounded-md flex items-center justify-center transition-colors cursor-pointer text-gray-600 hover:bg-orange-100 hover:text-orange-700')}>
          <Highlighter size={14}/><input type="color" defaultValue="#FFFF00" className="absolute opacity-0 w-0 h-0" onChange={e=>editor.chain().focus().setHighlight({color:e.target.value}).run()}/>
        </label>
        <Sep/>
        <ToolBtn onClick={()=>editor.chain().focus().setTextAlign('left').run()} active={editor.isActive({textAlign:'left'})} title="Left"><AlignLeft size={14}/></ToolBtn>
        <ToolBtn onClick={()=>editor.chain().focus().setTextAlign('center').run()} active={editor.isActive({textAlign:'center'})} title="Center"><AlignCenter size={14}/></ToolBtn>
        <ToolBtn onClick={()=>editor.chain().focus().setTextAlign('right').run()} active={editor.isActive({textAlign:'right'})} title="Right"><AlignRight size={14}/></ToolBtn>
        <ToolBtn onClick={()=>editor.chain().focus().setTextAlign('justify').run()} active={editor.isActive({textAlign:'justify'})} title="Justify"><AlignJustify size={14}/></ToolBtn>
        <Sep/>
        <ToolBtn onClick={()=>editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="Bullet List"><List size={14}/></ToolBtn>
        <ToolBtn onClick={()=>editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title="Numbered List"><ListOrdered size={14}/></ToolBtn>
        <ToolBtn onClick={()=>editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} title="Quote"><Quote size={14}/></ToolBtn>
        <ToolBtn onClick={()=>editor.chain().focus().setHorizontalRule().run()} title="Divider"><Minus size={14}/></ToolBtn>
        <Sep/>
        <ToolBtn onClick={addLink} active={editor.isActive('link')} title="Link"><LinkIcon size={14}/></ToolBtn>
        <ToolBtn onClick={addImage} title="Image"><ImageIcon size={14}/></ToolBtn>
        <ToolBtn onClick={addTable} title="Table"><TableIcon size={14}/></ToolBtn>
        <ToolBtn onClick={addYoutube} title="YouTube"><span className="text-xs font-black">YT</span></ToolBtn>
      </div>
      <EditorContent editor={editor} className="min-h-72 max-h-[600px] overflow-y-auto bg-white"/>
      <div className="bg-[#FDFAF5] border-t border-[#E8E0D5] px-3 py-1.5 flex justify-end">
        <span className="text-[11px] text-gray-400">{editor.storage.characterCount?.words?.()} शब्द · {editor.storage.characterCount?.characters?.()} अक्षर</span>
      </div>
    </div>
  )
}
