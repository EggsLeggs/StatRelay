import { redirect } from 'next/navigation'
import { Where } from 'payload'
import { Button } from '@/components/ui/button'
import { BotNav } from '@/components/bot-nav'
import { getPayloadUser, payloadClient } from '@/lib/payload'

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const payload = payloadClient

  const user = await getPayloadUser()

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

  // TODO: make this a context provider for the bot

  return (
    <div>
      <BotNav bot={bot} />
      <div className="p-4">{children}</div>
    </div>
  )
}
