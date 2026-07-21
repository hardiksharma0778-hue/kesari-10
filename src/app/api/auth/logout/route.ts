import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSession, clearCookieHeader } from '@/lib/auth'
import { cookies } from 'next/headers'
export async function POST() {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get('kesari-session')?.value
    if (token) await db.session.deleteMany({ where: { token } }).catch(() => {})
    return Response.json({ success: true }, { headers: { 'Set-Cookie': clearCookieHeader() } })
  } catch { return Response.json({ success: true }, { headers: { 'Set-Cookie': clearCookieHeader() } }) }
}
export async function GET() {
  return Response.json({ success: true }, { headers: { 'Set-Cookie': clearCookieHeader() } })
}
