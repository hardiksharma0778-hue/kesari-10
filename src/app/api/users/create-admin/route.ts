import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { requireSuperAdmin, hashPassword } from '@/lib/auth'
import { z } from 'zod'
const schema = z.object({ name: z.string().min(2), email: z.string().email(), password: z.string().min(8), role: z.enum(['ADMIN','SUPER_ADMIN']).default('ADMIN') })
export async function POST(req: NextRequest) {
  try {
    await requireSuperAdmin()
    const body = await req.json()
    const { name, email, password, role } = schema.parse(body)
    const existing = await db.user.findUnique({ where: { email } }).catch(() => null)
    if (existing) return Response.json({ error: 'Email already exists' }, { status: 409 })
    const hashed = await hashPassword(password)
    const user = await db.user.create({ data: { name, email, password: hashed, role }, select: { id:true,name:true,email:true,role:true,createdAt:true } })
    return Response.json({ user }, { status: 201 })
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return Response.json({ error: 'Unauthorized' }, { status: 401 })
    if (err.message === 'FORBIDDEN') return Response.json({ error: 'Super Admin only' }, { status: 403 })
    if (err?.name === 'ZodError') return Response.json({ error: err.errors[0].message }, { status: 400 })
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}
