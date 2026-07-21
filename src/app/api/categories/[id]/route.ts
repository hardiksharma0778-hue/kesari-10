import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { slugify } from '@/lib/utils'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin()
    const { id } = await params
    const body = await req.json()
    const data: any = {}
    if (body.name) { data.name = body.name; data.slug = slugify(body.name) }
    if (body.description !== undefined) data.description = body.description
    if (body.color) data.color = body.color
    if (body.icon !== undefined) data.icon = body.icon
    if (body.order !== undefined) data.order = body.order
    if (body.parentId !== undefined) data.parentId = body.parentId || null
    const category = await db.category.update({ where: { id }, data })
    return Response.json({ category })
  } catch (err: any) {
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin()
    const { id } = await params
    await db.post.updateMany({ where: { categoryId: id }, data: { categoryId: null } }).catch(() => {})
    await db.category.updateMany({ where: { parentId: id }, data: { parentId: null } }).catch(() => {})
    await db.category.delete({ where: { id } })
    return Response.json({ success: true })
  } catch { return Response.json({ error: 'Server error' }, { status: 500 }) }
}
