import { headers as getHeaders } from 'next/headers'
import { redirect } from 'next/navigation'

import { AppShell } from '@/components/app-shell'
import { withPayloadRetry } from '@/lib/payload'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await withPayloadRetry(async (payload) => {
    const headers = await getHeaders()
    const { user } = await payload.auth({ headers })

    if (!user) {
      redirect('/login')
    }
  })

  return <AppShell>{children}</AppShell>
}
