import { getSession } from '@/lib/auth'
export async function GET() {
  try {
    const user = await getSession().catch(() => null)
    if (!user) return Response.json({ user: null }, { status: 401 })
    return Response.json({ user })
  } catch { return Response.json({ user: null }, { status: 500 }) }
}
