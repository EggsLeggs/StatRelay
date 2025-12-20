import { Card, CardContent } from './ui/card'
import { Input } from './ui/input'
import payloadConfig from '@payload-config'
import { getPayload } from 'payload'
import { headers as getHeaders } from 'next/headers'
import Link from 'next/link'
import Image from 'next/image'
import { Bot } from '@/payload/payload-types'
import { Robot } from '@phosphor-icons/react/dist/ssr/Robot'
import { EmptyState } from './empty-state'

export async function BotGrid() {
  const payload = await getPayload({ config: payloadConfig })
  const headers = await getHeaders()
  const { user } = await payload.auth({ headers })

  const { docs: bots } = await payload.find({
    collection: 'bots',
    draft: false,
    limit: 1000,
    pagination: false,
    overrideAccess: false,
    user,
  })

  if (bots.length === 0) {
    return (
      <EmptyState
        icon={Robot}
        title="No bots yet"
        description="Get started by adding your first Discord bot to track its stats."
      />
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <Input placeholder="Search bots..." className="max-w-sm" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {bots.map((bot) => (
          <BotCard bot={bot} key={bot.id} />
        ))}
      </div>
    </div>
  )
}

const BotCard = ({ bot }: { bot: Bot }) => {
  return (
    <Link href={`/dashboard/bot/${bot.id}`} className="group">
      <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
        <CardContent className="p-4 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Image
                src={bot.avatar || '/default-avatar.png'}
                alt="Bot Icon"
                width={48}
                height={48}
                className="rounded-md"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm truncate">{bot.name}</h3>
              <p className="text-xs text-muted-foreground truncate">ID: {bot.botId}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
