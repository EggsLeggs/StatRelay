import { headers as getHeaders } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'

import { AppShell } from '@/components/app-shell'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const payload = await getPayload({ config })
  const headers = await getHeaders()
  const { user } = await payload.auth({ headers })

  if (!user) {
    redirect('/login')
  }

  return <AppShell>{children}</AppShell>
}
