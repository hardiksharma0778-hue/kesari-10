import { SignJWT, jwtVerify } from 'jose'
import bcrypt from 'bcryptjs'
import { cookies } from 'next/headers'
import { db } from '@/lib/db'

const SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || 'kesari-super-secret-jwt-key-change-in-production-2025'
)
const COOKIE_NAME = 'kesari-session'
const SESSION_DAYS = 7

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function createSession(userId: string): Promise<string> {
  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(SECRET)
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000)
  await db.session.create({ data: { userId, token, expiresAt } }).catch(() => {})
  return token
}

export function setCookieHeader(token: string): string {
  const maxAge = SESSION_DAYS * 24 * 60 * 60
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`
}

export function clearCookieHeader(): string {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT`
}

export async function getSession(): Promise<any | null> {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get(COOKIE_NAME)?.value
    if (!token) return null
    const { payload } = await jwtVerify(token, SECRET)
    const userId = payload.userId as string
    if (!userId) return null
    const session = await db.session.findUnique({
      where: { token },
      include: { user: { select: { id: true, name: true, email: true, role: true, avatar: true, bio: true, phone: true, isBlocked: true, isMuted: true } } }
    }).catch(() => null)
    if (!session || session.expiresAt < new Date()) return null
    if (session.user.isBlocked) return null
    return session.user
  } catch {
    return null
  }
}

export async function requireAuth(): Promise<any> {
  const user = await getSession()
  if (!user) throw new Error('UNAUTHORIZED')
  return user
}

export async function requireAdmin(): Promise<any> {
  const user = await getSession()
  if (!user) throw new Error('UNAUTHORIZED')
  if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') throw new Error('FORBIDDEN')
  return user
}

export async function requireSuperAdmin(): Promise<any> {
  const user = await getSession()
  if (!user) throw new Error('UNAUTHORIZED')
  if (user.role !== 'SUPER_ADMIN') throw new Error('FORBIDDEN')
  return user
}

export async function deleteSession(token: string): Promise<void> {
  await db.session.deleteMany({ where: { token } }).catch(() => {})
}
