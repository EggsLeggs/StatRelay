import { headers as getHeaders } from 'next/headers.js'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import qs from 'qs'
import { TopNav } from '@/components/top-nav'

export default async function Layout({ children }: { children: React.ReactNode }) {
  const payload = await getPayload({ config })
  const headers = await getHeaders()

  const { user } = await payload.auth({ headers })

  if (!user || !user.id) {
    console.warn('👤 ⤳ ⚠️ No user found so redirecting to login')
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

  const bgStatic = {
    backgroundImage: `url(/dark-noise.png)`,
    backgroundRepeat: 'repeat',
    backgroundPosition: '0 0',
    backgroundSize: '100px 100px',
  }

  return (
    <div
      className="min-h-screen w-full flex flex-col bg-secondary text-secondary-foreground"
      style={bgStatic}
    >
      <TopNav />
      {children}
    </div>
  )
}
