// @ts-nocheck
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import AdminTopbar from '@/components/admin/AdminTopbar'
import SettingsForm from '@/components/admin/SettingsForm'
export const dynamic = 'force-dynamic'
export default async function SettingsPage() {
  const [settingsArr, user] = await Promise.all([
    db.siteSettings.findMany().catch(() => []),
    getSession().catch(() => null)
  ])
  const settings: Record<string,string> = {}
  settingsArr.forEach((s: any) => { settings[s.key] = s.value })
  return (<><AdminTopbar title="Settings" subtitle="पोर्टल सेटिंग्स"/><div className="p-7 max-w-3xl"><SettingsForm settings={settings} isSuperAdmin={user?.role==='SUPER_ADMIN'}/></div></>)
}
