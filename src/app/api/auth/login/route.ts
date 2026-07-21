import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { hashPassword, createSession, setCookieHeader } from '@/lib/auth'
import bcrypt from 'bcryptjs'

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json()
    if (!email || !password) return Response.json({ error: 'Email and password required' }, { status: 400 })
    const user = await db.user.findUnique({ where: { email: email.toLowerCase().trim() } }).catch(() => null)
    if (!user) return Response.json({ error: 'Invalid email or password' }, { status: 401 })
    if (user.isBlocked) return Response.json({ error: `Account blocked: ${user.blockReason || 'Contact admin'}` }, { status: 403 })
    const valid = await bcrypt.compare(password, user.password)
    if (!valid) return Response.json({ error: 'Invalid email or password' }, { status: 401 })
    await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } }).catch(() => {})
    const token = await createSession(user.id)
    const cookieHeader = setCookieHeader(token)
    return Response.json(
      { user: { id: user.id, name: user.name, email: user.email, role: user.role }, role: user.role },
      { headers: { 'Set-Cookie': cookieHeader } }
    )
  } catch { return Response.json({ error: 'Server error' }, { status: 500 }) }
}
