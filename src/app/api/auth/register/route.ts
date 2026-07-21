import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { hashPassword, createSession, setCookieHeader } from '@/lib/auth'
import { z } from 'zod'
const schema = z.object({ name: z.string().min(2,'Name must be at least 2 characters'), email: z.string().email('Invalid email'), password: z.string().min(8,'Password must be at least 8 characters') })
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, email, password } = schema.parse(body)
    const existing = await db.user.findUnique({ where: { email: email.toLowerCase() } }).catch(() => null)
    if (existing) return Response.json({ error: 'Email already registered' }, { status: 409 })
    const hashed = await hashPassword(password)
    const user = await db.user.create({ data: { name, email: email.toLowerCase(), password: hashed, role: 'READER' } })
    const token = await createSession(user.id)
    const cookieHeader = setCookieHeader(token)
    return Response.json(
      { user: { id: user.id, name: user.name, email: user.email, role: user.role }, role: user.role },
      { status: 201, headers: { 'Set-Cookie': cookieHeader } }
    )
  } catch (err: any) {
    if (err?.name === 'ZodError') return Response.json({ error: err.errors[0].message }, { status: 400 })
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}
