// @ts-nocheck
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import AdminTopbar from '@/components/admin/AdminTopbar'
import UsersManager from '@/components/admin/UsersManager'
export const dynamic = 'force-dynamic'
export default async function UsersPage({ searchParams }: any) {
  const { filter, search, page = '1' } = await searchParams
  const me = await getSession().catch(() => null)
  const pageNum = parseInt(page), limit = 15
  const where: any = {}
  if (search) where.OR = [{ name: { contains: search } }, { email: { contains: search } }]
  if (filter === 'blocked') where.isBlocked = true
  if (filter === 'muted') where.isMuted = true
  if (filter === 'admin') where.role = { in: ['ADMIN','SUPER_ADMIN'] }
  if (filter === 'reader') where.role = 'READER'
  const [users, total] = await Promise.all([
    db.user.findMany({ where, skip:(pageNum-1)*limit, take:limit, orderBy:{ createdAt:'desc' },
      select:{ id:true,name:true,email:true,role:true,avatar:true,isBlocked:true,isMuted:true,blockReason:true,muteReason:true,blockedAt:true,blockedBy:true,lastLoginAt:true,createdAt:true,_count:{ select:{ posts:true,comments:true } } } }).catch(() => []),
    db.user.count({ where }).catch(() => 0)
  ])
  return (<><AdminTopbar title="User Management" subtitle={`${total} users`}/><div className="p-7"><UsersManager users={users} total={total} page={pageNum} pages={Math.ceil(total/limit)} currentFilter={filter} currentSearch={search} me={me || { id:'', name:'', role:'ADMIN' }}/></div></>)
}
