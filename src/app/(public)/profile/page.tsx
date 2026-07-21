// @ts-nocheck
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import ProfileForm from '@/components/public/ProfileForm'
export const dynamic = 'force-dynamic'
export default async function ProfilePage() {
  const user = await getSession().catch(() => null)
  if (!user) redirect('/login')
  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-black text-gray-800 mb-6">My Profile</h1>
      <ProfileForm user={user}/>
    </div>
  )
}
