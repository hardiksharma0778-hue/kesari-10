// @ts-nocheck
import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
export async function GET() {
  try {
    const settings = await db.siteSettings.findMany()
    const obj: Record<string,string> = {}
    settings.forEach((s: any) => { obj[s.key] = s.value })
    return Response.json({ settings: obj })
  } catch { return Response.json({ settings: {} }) }
}
export async function POST(req: NextRequest) {
  try {
    await requireAdmin()
    const body = await req.json()
    await Promise.all(Object.entries(body).map(([key, value]: any) =>
      db.siteSettings.upsert({ where: { key }, update: { value: String(value) }, create: { key, value: String(value) } })
    ))
    return Response.json({ success: true })
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED') return Response.json({ error: 'Unauthorized' }, { status: 401 })
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}
