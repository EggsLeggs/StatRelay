import { headers as getHeaders } from 'next/headers.js'
import { redirect } from 'next/navigation'
import { getPayload, Where } from 'payload'
import config from '@payload-config'
import { Button } from '@/app/(frontend)/_components/ui/button'
import { BotNav } from '@/app/(frontend)/_components/bot-nav'

export default async function Layout({ children, params }: { children: React.ReactNode, params: Promise<{ id: string}>  }) {
  const { id } = await params
  const payload = await getPayload({ config })
  const headers = await getHeaders()

  const { user } = await payload.auth({ headers })

  const where: Where = {
    "id": {
      equals: id
    }
  }

  const bots = await payload.find({
    collection: 'bots',
    where,
    limit: 1,
    overrideAccess: false,
    user,
  })

  if (bots.totalDocs === 0) return redirect('/dashboard')

  // TODO: make this a context provider for the bot

  return (
    <div>
<BotNav bot={bots.docs[0]}/>
      <div className='p-4'>
        {children}
      </div>
    </div>
  )
}
