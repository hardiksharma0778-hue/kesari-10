import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
export async function POST(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const ad = await db.advertisement.update({ where: { id }, data: { clicks: { increment: 1 } }, select: { redirectUrl: true } })
    return Response.json({ redirectUrl: ad.redirectUrl })
  } catch { return Response.json({ error: 'Not found' }, { status: 404 }) }
}
