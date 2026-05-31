import { redirect } from 'next/navigation'
import { getPayload, Where } from 'payload'
import config from '@payload-config'

import { BotProvider } from '@/components/bot-context'
import { RecordRecentBot } from '@/components/record-recent-bot'

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const payload = await getPayload({ config })
  const headers = await getHeaders()
  const { user } = await payload.auth({ headers })

  let bot
  try {
    bot = await payload.findByID({
      collection: 'bots',
      id: id,
      overrideAccess: false,
      user,
    })
  } catch (error) {
    console.error('🤖 ⤳ ⚠️ Error fetching bot (user may not have access):', error)
    return redirect('/dashboard')
  }

  const bots = await payload.find({
    collection: 'bots',
    where,
    limit: 1,
    overrideAccess: false,
    user,
    select: {
      botId: true,
      name: true,
      avatar: true,
      active: true,
      owner: true,
      updatedAt: true,
      createdAt: true,
    },
  })

  if (bots.totalDocs === 0) return redirect('/dashboard')

  const bot = bots.docs[0]

  return (
    <BotProvider bot={bot}>
      <div className="flex min-h-0 flex-1 flex-col">
        <RecordRecentBot bot={bot} />
        {children}
      </div>
    </BotProvider>
  )
}
