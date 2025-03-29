import { SidebarNav } from '@/app/(frontend)/_components/sidebar-nav'
import { headers as getHeaders } from 'next/headers.js'
import { Button } from '@/app/(frontend)/_components/ui/button'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import { LogoutButton } from '../_components/logout-button'
import qs from 'qs'

export default async function Layout({ children }: { children: React.ReactNode }) {
  const payload = await getPayload({ config })
  const headers = await getHeaders()

  const { user } = await payload.auth({ headers })

  if (!user) {
    const query = qs.stringify(
      {
        title: 'Welcome back',
        description: 'Please log back into your account to visit the dashboard.',
        redirect: '/dashboard',
      },
      { addQueryPrefix: true },
    )

    redirect(`/login${query}`)
  }

  return (
    <div className="grid min-h-screen w-full lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-gray-100/40 lg:block relative">
        <SidebarNav items={[]} />
        <div className="absolute bottom-4 left-4 right-4">
          <LogoutButton />
          <div className="text-sm text-muted-foreground">
            Need some help?
            <Button variant="link" className="px-2 text-sm">
              Drop us a word
            </Button>
          </div>
        </div>
      </div>
      {children}
    </div>
  )
}
